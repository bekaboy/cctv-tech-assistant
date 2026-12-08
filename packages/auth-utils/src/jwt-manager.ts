import { SignJWT, jwtVerify, importSPKI, exportSPKI, generateKeyPair } from 'jose';
import { config } from '@cctv/config';
import { SecureStore, TokenPair } from './secure-store';
import { UserId, OrganizationId, DeviceId, IsoDateTime } from '@cctv/shared-types';

export interface JwtPayload {
  sub: UserId;
  org: OrganizationId;
  device: DeviceId;
  roles: string[];
  iat: number;
  exp: number;
  iss: string;
  aud: string;
}

export class JwtManager {
  private static accessKey: CryptoKey | null = null;
  private static refreshKey: CryptoKey | null = null;

  static async initialize(): Promise<void> {
    const secret = new TextEncoder().encode(config.auth.jwtSecret);
    this.accessKey = await importSPKI(
      `-----BEGIN PUBLIC KEY-----\n${secret.toString()}\n-----END PUBLIC KEY-----`,
      'HS256'
    );
    this.refreshKey = await importSPKI(
      `-----BEGIN PUBLIC KEY-----\n${secret.toString()}\n-----END PUBLIC KEY-----`,
      'HS256'
    );
  }

  static async createAccessToken(payload: Omit<JwtPayload, 'iat' | 'exp' | 'iss' | 'aud'>): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    return new SignJWT({ ...payload, iat: now })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt(now)
      .setExpirationTime(config.auth.accessTtl)
      .setIssuer(config.auth.issuer)
      .setAudience(config.auth.audience)
      .sign(this.accessKey!);
  }

  static async createRefreshToken(payload: Omit<JwtPayload, 'iat' | 'exp' | 'iss' | 'aud'>): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    return new SignJWT({ ...payload, iat: now })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt(now)
      .setExpirationTime(config.auth.refreshTtl)
      .setIssuer(config.auth.issuer)
      .setAudience(config.auth.audience)
      .sign(this.refreshKey!);
  }

  static async verifyAccessToken(token: string): Promise<JwtPayload | null> {
    try {
      const { payload } = await jwtVerify(token, this.accessKey!, {
        issuer: config.auth.issuer,
        audience: config.auth.audience,
      });
      return payload as unknown as JwtPayload;
    } catch {
      return null;
    }
  }

  static async verifyRefreshToken(token: string): Promise<JwtPayload | null> {
    try {
      const { payload } = await jwtVerify(token, this.refreshKey!, {
        issuer: config.auth.issuer,
        audience: config.auth.audience,
      });
      return payload as unknown as JwtPayload;
    } catch {
      return null;
    }
  }

  static async createTokenPair(
    userId: UserId,
    orgId: OrganizationId,
    deviceId: DeviceId,
    roles: string[]
  ): Promise<TokenPair> {
    const payload = { sub: userId, org: orgId, device: deviceId, roles };
    const [accessToken, refreshToken] = await Promise.all([
      this.createAccessToken(payload),
      this.createRefreshToken(payload),
    ]);
    const expiresAt = Date.now() + this.parseTtl(config.auth.accessTtl);
    return { accessToken, refreshToken, expiresAt };
  }

  static async refreshTokenPair(refreshToken: string): Promise<TokenPair | null> {
    const payload = await this.verifyRefreshToken(refreshToken);
    if (!payload) return null;
    return this.createTokenPair(payload.sub, payload.org, payload.device, payload.roles);
  }

  private static parseTtl(ttl: string): number {
    const match = ttl.match(/^(\d+)([smhd])$/);
    if (!match) return 15 * 60 * 1000;
    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
    return value * (multipliers[unit] ?? 1000);
  }
}