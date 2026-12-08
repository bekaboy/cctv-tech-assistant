import { config } from '@cctv/config';
import * as SecureStore from 'expo-secure-store';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export class SecureStore {
  private static prefix = 'cctv_';

  static async set(key: string, value: string): Promise<void> {
    await SecureStore.setItemAsync(this.prefix + key, value);
  }

  static async get(key: string): Promise<string | null> {
    return SecureStore.getItemAsync(this.prefix + key);
  }

  static async delete(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(this.prefix + key);
  }

  static async setTokenPair(pair: TokenPair): Promise<void> {
    await this.set('token_pair', JSON.stringify(pair));
  }

  static async getTokenPair(): Promise<TokenPair | null> {
    const data = await this.get('token_pair');
    return data ? JSON.parse(data) : null;
  }

  static async clearTokens(): Promise<void> {
    await this.delete('token_pair');
  }

  static async setDeviceKeys(publicKey: string, privateKey: string): Promise<void> {
    await this.set('device_public_key', publicKey);
    await this.set('device_private_key', privateKey);
  }

  static async getDeviceKeys(): Promise<{ publicKey: string; privateKey: string } | null> {
    const [publicKey, privateKey] = await Promise.all([
      this.get('device_public_key'),
      this.get('device_private_key'),
    ]);
    return publicKey && privateKey ? { publicKey, privateKey } : null;
  }
}