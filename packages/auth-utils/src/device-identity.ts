import { generateKeyPair, exportSPKI, importSPKI } from 'jose';
import { SecureStore } from './secure-store';
import { DeviceId } from '@cctv/shared-types';
import { config } from '@cctv/config';

export interface DeviceKeys {
  publicKey: string;
  privateKey: string;
}

export class DeviceIdentity {
  static async register(): Promise<DeviceKeys> {
    const existing = await SecureStore.getDeviceKeys();
    if (existing) return existing;

    const { publicKey, privateKey } = await generateKeyPair('ES256', {
      extractable: true,
    });

    const publicKeySpki = await exportSPKI(publicKey);
    const privateKeyPkcs8 = await exportSPKI(privateKey);

    await SecureStore.setDeviceKeys(publicKeySpki, privateKeyPkcs8);

    return { publicKey: publicKeySpki, privateKey: privateKeyPkcs8 };
  }

  static async getDeviceId(): Promise<DeviceId> {
    const keys = await SecureStore.getDeviceKeys();
    if (!keys) {
      const newKeys = await this.register();
      return this.hashKey(newKeys.publicKey) as DeviceId;
    }
    return this.hashKey(keys.publicKey) as DeviceId;
  }

  static async signChallenge(challenge: string): Promise<string> {
    const keys = await SecureStore.getDeviceKeys();
    if (!keys) throw new Error('Device not registered');

    const privateKey = await importSPKI(keys.privateKey, 'ES256');
    const encoder = new TextEncoder();
    const signature = await crypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      privateKey,
      encoder.encode(challenge)
    );

    return btoa(String.fromCharCode(...new Uint8Array(signature)));
  }

  static async verifySignature(deviceId: DeviceId, challenge: string, signature: string): Promise<boolean> {
    const keys = await SecureStore.getDeviceKeys();
    if (!keys) return false;

    const publicKey = await importSPKI(keys.publicKey, 'ES256');
    const encoder = new TextEncoder();
    const sigBytes = Uint8Array.from(atob(signature), (c) => c.charCodeAt(0));

    return crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      publicKey,
      sigBytes,
      encoder.encode(challenge)
    );
  }

  private static async hashKey(key: string): Promise<string> {
    const encoder = new TextEncoder();
    const hash = await crypto.subtle.digest('SHA-256', encoder.encode(key));
    return btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/[+/=]/g, '').substring(0, 32);
  }

  static async rotateKeys(): Promise<DeviceKeys> {
    await SecureStore.delete('device_public_key');
    await SecureStore.delete('device_private_key');
    return this.register();
  }
}