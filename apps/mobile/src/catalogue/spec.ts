import type { DeviceKind } from './types';

/**
 * Versioned compact spec encoding shared with tools/catalogue/build_catalogue.py.
 * The order is part of the format. Never reorder a list without changing SPEC_CODEC
 * in both the importer and this file.
 */
export const SPEC_CODEC = 'array-v1';

export const CAMERA_SPEC_KEYS = [
  'res',
  'sensor',
  'lens',
  'fov',
  'night',
  'power',
  'psrc',
  'conn',
  'proto',
  'video',
  'audio',
  'storage',
  'ptz',
  'ip',
  'ik',
  'env',
  'temp',
  'dims',
  'wt_g',
  'soc',
  'cloud',
  'markets',
  'status',
  'year',
  'eos',
  'eol',
  'gen',
  'ndaa',
  'features',
] as const;

export const RECORDER_SPEC_KEYS = [
  'ch',
  'rec_kind',
  'analog',
  'outputs',
  'storage',
  'net',
  'poe',
  'proto',
  'bw',
  'alarm',
  'audio',
  'usb',
  'remote',
  'wt_cond',
  'power',
  'form',
  'dims',
  'wt_g',
  'temp',
  'ndaa',
  'cloud',
  'status',
  'year',
  'compat',
  'features',
] as const;

export const NETWORK_SPEC_KEYS = [
  'desc',
  'part',
  'u',
  'full',
  'wt',
  'ports',
  'eth',
  'eth_types',
  'wifi_n',
  'wifi_types',
  'radios',
  'poe',
  'io',
] as const;

export const SPEC_KEYS: Record<DeviceKind, readonly string[]> = {
  camera: CAMERA_SPEC_KEYS,
  recorder: RECORDER_SPEC_KEYS,
  network: NETWORK_SPEC_KEYS,
};

export type SpecMap = Record<string, unknown>;

function isPresent(value: unknown): boolean {
  return value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0);
}

/**
 * Decode [presence-bitmask, present values...] into an object using the key order
 * for the device kind. The bitmask is read arithmetically so it also works above
 * the signed 32-bit boundary used by JavaScript bitwise operators.
 */
export function decodeSpec(kind: DeviceKind, encoded: unknown): SpecMap {
  if (!Array.isArray(encoded) || encoded.length === 0) return {};
  const mask = Number(encoded[0]);
  if (!Number.isFinite(mask) || mask < 0) return {};

  const keys = SPEC_KEYS[kind];
  const out: SpecMap = {};
  let valueIndex = 1;

  for (let index = 0; index < keys.length; index += 1) {
    const present = Math.floor(mask / 2 ** index) % 2 === 1;
    if (!present) continue;
    if (valueIndex >= encoded.length) break;
    const value = encoded[valueIndex];
    valueIndex += 1;
    if (isPresent(value)) out[keys[index]!] = value;
  }

  return out;
}

export function isSpecCodecSupported(codec: string | null | undefined): boolean {
  return codec === SPEC_CODEC;
}
