import { Linking } from 'react-native';

const SAFE_PROTOCOLS = new Set(['http:', 'https:']);

export function isSafeExternalUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return SAFE_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Opens an official http(s) link outside the app. Returns false for malformed
 * URLs and for devices that cannot handle the target.
 */
export async function openExternal(value: string): Promise<boolean> {
  const url = value.trim();
  if (!isSafeExternalUrl(url)) return false;
  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) return false;
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}
