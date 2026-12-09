import { useMemo } from 'react';
import { PixelRatio, Platform, useColorScheme } from 'react-native';
import type { TextStyle } from 'react-native';
import type { TokenSet } from '@cctv/ui-tokens';
import tokensJson from '@cctv/ui-tokens/tokens.json';
import type { Locale } from '../i18n';

const tokens = tokensJson as TokenSet;

export type ThemeMode = 'light' | 'dark';
export type TypeWeight = 'regular' | 'medium' | 'semibold';

export interface SemanticColors {
  bg: string;
  surface1: string;
  surface2: string;
  surface3: string;
  selected: string;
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

function lightPalette(): SemanticColors {
  const c = tokens.color;
  return {
    bg: c.surface.base.hex,
    surface1: c.surface.elevated.hex,
    surface2: c.surface.raised.hex,
    surface3: c.surface.sunken.hex,
    selected: c.surface.selected.hex,
    text1: c.text.primary.hex,
    text2: c.text.secondary.hex,
    text3: c.text.tertiary.hex,
    textDisabled: c.text.disabled.hex,
    textInverse: c.text.inverse.hex,
    borderSubtle: c.border.subtle.hex,
    borderStrong: c.border.strong.hex,
    borderControl: c.border.control.hex,
    brand: c.brand.light.hex,
    brandHover: c.brand.hover.hex,
    onBrand: c.brand.onBrand.hex,
    focus: c.border.focus.hex,
    danger: c.danger.light.hex,
    warning: c.warning.light.hex,
  };
}

function darkPalette(): SemanticColors {
  const c = tokens.color;
  return {
    bg: c.surfaceDark.base.hex,
    surface1: c.surfaceDark.elevated.hex,
    surface2: c.surfaceDark.raised.hex,
    surface3: c.surfaceDark.sunken.hex,
    selected: c.surfaceDark.selected.hex,
    text1: c.textDark.primary.hex,
    text2: c.textDark.secondary.hex,
    text3: c.textDark.tertiary.hex,
    textDisabled: c.textDark.disabled.hex,
    textInverse: c.textDark.inverse.hex,
    borderSubtle: c.border.subtleDark.hex,
    borderStrong: c.border.strongDark.hex,
    borderControl: c.border.controlDark.hex,
    brand: c.brandDark.light.hex,
    brandHover: c.brandDark.hover.hex,
    onBrand: c.brandDark.onBrand.hex,
    focus: c.border.focusDark.hex,
    danger: c.danger.dark.hex,
    warning: c.warning.dark.hex,
  };
}

const palettes: Record<ThemeMode, SemanticColors> = {
  light: lightPalette(),
  dark: darkPalette(),
};

export const space = {
  xxs: tokens.spacing.scale[1],
  xs: tokens.spacing.scale[2],
  sm: tokens.spacing.scale[3],
  md: tokens.spacing.scale[4],
  lg: tokens.spacing.scale[5],
  xl: tokens.spacing.scale[6],
  '2xl': tokens.spacing.scale[7],
  '3xl': tokens.spacing.scale[8],
  '4xl': tokens.spacing.scale[9],
  '5xl': tokens.spacing.scale[10],
} as const;

export const radii = {
  none: tokens.radius.none,
  sm: tokens.radius.sm,
  md: tokens.radius.md,
  lg: tokens.radius.lg,
} as const;

export const durations = tokens.transitions;

export const fontFiles = {
  latin: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
  },
  ethiopic: {
    regular: 'NotoSansEthiopic_400Regular',
    medium: 'NotoSansEthiopic_500Medium',
    semibold: 'NotoSansEthiopic_600SemiBold',
  },
} as const;

function webParam(name: string): string | null {
  if (Platform.OS !== 'web') return null;
  const location = (globalThis as { location?: { search?: string } }).location;
  if (!location?.search) return null;
  return new URLSearchParams(location.search).get(name);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export interface Theme {
  mode: ThemeMode;
  color: SemanticColors;
  scale: number;
}

export function useTheme(): Theme {
  const scheme = useColorScheme();
  const override = webParam('theme');
  const mode: ThemeMode =
    override === 'dark' || override === 'light' ? override : scheme === 'dark' ? 'dark' : 'light';

  const queryScale = Number(webParam('fontScale'));
  const nativeScale = Platform.OS === 'web' ? 1 : PixelRatio.getFontScale();
  const baseScale = Number.isFinite(queryScale) && queryScale > 0 ? queryScale : nativeScale;
  const scale = clamp(baseScale, 0.85, 2);

  return { mode, color: palettes[mode], scale };
}

export interface TypeOptions {
  weight?: TypeWeight;
  latinOnly?: boolean;
  tabular?: boolean;
  lineHeight?: number;
}

export function useType(locale: Locale): (size: number, options?: TypeOptions) => TextStyle {
  const theme = useTheme();
  return useMemo(() => {
    return (size: number, options: TypeOptions = {}): TextStyle => {
      const weight = options.weight ?? 'regular';
      const family =
        options.latinOnly || locale === 'en' ? fontFiles.latin[weight] : fontFiles.ethiopic[weight];
      const multiplier = options.lineHeight ?? (locale === 'am' ? 1.6 : 1.5);
      const scaled = size * theme.scale;
      return {
        fontFamily: family,
        fontSize: scaled,
        lineHeight: Math.round(scaled * multiplier),
        ...(options.tabular ? { fontVariant: ['tabular-nums'] as TextStyle['fontVariant'] } : null),
      };
    };
  }, [locale, theme.scale]);
}
