import { generateKeyPair, exportSPKI, exportPKCS8, importPKCS8, importSPKI } from 'jose';
import type { DeviceId } from '@cctv/shared-types';
import { SecureStore } from './secure-store';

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
    const privateKeyPkcs8 = await exportPKCS8(privateKey);

    await SecureStore.setDeviceKeys(publicKeySpki, privateKeyPkcs8);

    return { publicKey: publicKeySpki, privateKey: privateKeyPkcs8 };
  }

  static async getDeviceId(): Promise<DeviceId> {
    const keys = await SecureStore.getDeviceKeys();
    if (!keys) {
      const newKeys = await this.register();
      return (await this.hashKey(newKeys.publicKey)) as DeviceId;
    }
    return (await this.hashKey(keys.publicKey)) as DeviceId;
  }

  static async signChallenge(challenge: string): Promise<string> {
    const keys = await SecureStore.getDeviceKeys();
    if (!keys) throw new Error('Device not registered');

    const privateKey = await importPKCS8(keys.privateKey, 'ES256');
    const encoder = new TextEncoder();
    const signature = await crypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      privateKey as CryptoKey,
      encoder.encode(challenge)
    );

    return btoa(String.fromCharCode(...new Uint8Array(signature)));
  }

  static async verifySignature(
    deviceId: DeviceId,
    challenge: string,
    signature: string
  ): Promise<boolean> {
    const keys = await SecureStore.getDeviceKeys();
    if (!keys) return false;

    const publicKey = await importSPKI(keys.publicKey, 'ES256');
    const encoder = new TextEncoder();
    const sigBytes = Uint8Array.from(atob(signature), c => c.charCodeAt(0));

    return crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      publicKey as CryptoKey,
      sigBytes,
      encoder.encode(challenge)
    );
  }

  private static async hashKey(key: string): Promise<string> {
    const encoder = new TextEncoder();
    const hash = await crypto.subtle.digest('SHA-256', encoder.encode(key));
    return btoa(String.fromCharCode(...new Uint8Array(hash)))
      .replace(/[+/=]/g, '')
      .substring(0, 32);
  }

  static async rotateKeys(): Promise<DeviceKeys> {
    await SecureStore.delete('device_public_key');
    await SecureStore.delete('device_private_key');
    return this.register();
  }
}
