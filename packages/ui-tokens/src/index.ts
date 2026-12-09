import tokensJson from '../tokens.json' with { type: 'json' };
import type { ColorMode, ColorTokens, TokenSet } from './types';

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

function readColor(group: { hex: string }): string {
  return group.hex;
}

export interface SemanticPalette {
  bg: string;
  surface1: string;
  surface2: string;
  surface3: string;
  selected: string;
  scrim: string;
  text1: string;
  text2: string;
  text3: string;
  textDisabled: string;
  textInverse: string;
  borderSubtle: string;
  borderStrong: string;
  borderControl: string;
  brand: string;
  brandHover: string;
  onBrand: string;
  focus: string;
  danger: string;
  warning: string;
}

/** Resolve the semantic palette for a theme. This is the only place colors are mapped. */
export function palette(mode: ColorMode): SemanticPalette {
  const c: ColorTokens = tokens.color;
  const dark = mode === 'dark';
  const surface = dark ? c.surfaceDark : c.surface;
  const text = dark ? c.textDark : c.text;
  return {
    bg: readColor(surface.base),
    surface1: readColor(surface.elevated),
    surface2: readColor(surface.raised),
    surface3: readColor(surface.sunken),
    selected: readColor(surface.selected),
    scrim: readColor(surface.overlay),
    text1: readColor(text.primary),
    text2: readColor(text.secondary),
    text3: readColor(text.tertiary),
    textDisabled: readColor(text.disabled),
    textInverse: readColor(text.inverse),
    borderSubtle: readColor(dark ? c.border.subtleDark : c.border.subtle),
    borderStrong: readColor(dark ? c.border.strongDark : c.border.strong),
    borderControl: readColor(dark ? c.border.controlDark : c.border.control),
    brand: readColor(dark ? c.brandDark.light : c.brand.light),
    brandHover: readColor(dark ? c.brandDark.hover : c.brand.hover),
    onBrand: readColor(dark ? c.brandDark.onBrand : c.brand.onBrand),
    focus: readColor(dark ? c.border.focusDark : c.border.focus),
    danger: readColor(dark ? c.danger.dark : c.danger.light),
    warning: readColor(dark ? c.warning.dark : c.warning.light),
  };
}

/** Resolve one token by semantic name and theme. */
export function getColor(mode: ColorMode, name: keyof SemanticPalette): string {
  return palette(mode)[name];
}

export function spacing(value: number): number {
  return value * tokens.spacing.unit;
}

export const {
  spacing: spacingScale,
  radius,
  typography,
  shadows,
  breakpoints,
  transitions,
  zIndex,
} = tokens;
