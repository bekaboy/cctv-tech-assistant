import { config } from '@cctv/config';
import type { AppLockState } from '@cctv/shared-types';
import { SecureStore } from './secure-store';

export interface LockConfig {
  timeoutMs: number;
  biometricEnabled: boolean;
}

export class AppLock {
  private static state: AppLockState = 'unlocked';
  private static lastActivity: number = Date.now();
  private static lockTimer: ReturnType<typeof setTimeout> | null = null;
  private static config: LockConfig = {
    timeoutMs: config.auth.appLockTimeoutMs,
    biometricEnabled: false,
  };

  static initialize(config?: Partial<LockConfig>): void {
    if (config) this.config = { ...this.config, ...config };
    this.resetTimer();
  }

  static getState(): AppLockState {
    return this.state;
  }

  static async lock(): Promise<void> {
    this.state = this.config.biometricEnabled ? 'biometric_required' : 'locked';
    this.clearTimer();
    await SecureStore.set('app_locked', 'true');
  }

  static async unlock(biometricVerified: boolean = false): Promise<boolean> {
    if (this.state === 'biometric_required' && !biometricVerified) {
      return false;
    }
    this.state = 'unlocked';
    this.lastActivity = Date.now();
    this.resetTimer();
    await SecureStore.delete('app_locked');
    return true;
  }

  static async isLocked(): Promise<boolean> {
    const stored = await SecureStore.get('app_locked');
    if (stored === 'true' && this.state === 'unlocked') {
      this.state = this.config.biometricEnabled ? 'biometric_required' : 'locked';
    }
    return this.state !== 'unlocked';
  }

  static recordActivity(): void {
    this.lastActivity = Date.now();
    this.resetTimer();
  }

  static enableBiometric(enabled: boolean): void {
    this.config.biometricEnabled = enabled;
  }

  static getConfig(): LockConfig {
    return { ...this.config };
  }

  private static resetTimer(): void {
    this.clearTimer();
    this.lockTimer = setTimeout(() => {
      this.lock();
    }, this.config.timeoutMs);
  }

  private static clearTimer(): void {
    if (this.lockTimer) {
      clearTimeout(this.lockTimer);
      this.lockTimer = null;
    }
  }
}
