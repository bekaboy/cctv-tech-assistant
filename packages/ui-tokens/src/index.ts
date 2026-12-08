import tokensJson from './tokens.json' with { type: 'json' };
import type { TokenSet } from './types';

export const tokens = tokensJson as TokenSet;

export type {
  TokenSet,
  ColorToken,
  ColorMode,
  SpacingToken,
  RadiusToken,
  TypographyToken,
  ShadowToken,
} from './types';

export { default as contrastRatio } from 'tinycolor2';

export function getColor(mode: 'light' | 'dark', path: string): string {
  const obj = mode === 'dark' ? tokens.color : tokens.color;
  const keys = path.split('.');
  let current: unknown = obj;
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return '';
    }
  }
  return typeof current === 'object' && current !== null && 'hex' in current
    ? (current as { hex: string }).hex
    : '';
}

export function spacing(value: number): number {
  return value * tokens.spacing.unit;
}

export const { spacing: spacingScale, radius, typography, shadows, breakpoints, transitions, zIndex } = tokens;