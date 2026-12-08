export interface ColorValue {
  hex: string;
  contrastOnWhite?: number;
  contrastOnBlack?: number;
  contrastOnSurfaceBase?: number;
  contrastOnSurfaceDarkBase?: number;
}

export interface ColorGroup {
  light: ColorValue;
  hover: ColorValue;
  onBrand: ColorValue;
}

export interface SurfaceGroup {
  base: ColorValue;
  elevated: ColorValue;
  overlay: ColorValue;
}

export interface TextGroup {
  primary: ColorValue;
  secondary: ColorValue;
  tertiary: ColorValue;
  inverse: ColorValue;
  disabled: ColorValue;
}

export interface BorderGroup {
  control: ColorValue;
  controlDark: ColorValue;
  focus: ColorValue;
  focusDark: ColorValue;
}

export interface SemanticColorGroup {
  light: ColorValue;
  dark: ColorValue;
}

export interface ColorTokens {
  brand: ColorGroup;
  brandDark: ColorGroup;
  surface: SurfaceGroup;
  surfaceDark: SurfaceGroup;
  text: TextGroup;
  textDark: TextGroup;
  border: BorderGroup;
  danger: SemanticColorGroup;
  success: SemanticColorGroup;
  warning: SemanticColorGroup;
}

export interface SpacingTokens {
  scale: number[];
  unit: number;
}

export interface RadiusTokens {
  none: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: number;
}

export interface FontFamilyTokens {
  sans: string;
  sansEthiopic: string;
  mono: string;
}

export interface FontSizeTokens {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  '2xl': number;
  '3xl': number;
  '4xl': number;
}

export interface FontWeightTokens {
  regular: number;
  medium: number;
  semibold: number;
  bold: number;
}

export interface LineHeightTokens {
  tight: number;
  normal: number;
  relaxed: number;
}

export interface LetterSpacingTokens {
  tight: string;
  normal: string;
  wide: string;
}

export interface TypographyTokens {
  fontFamilies: FontFamilyTokens;
  fontSizes: FontSizeTokens;
  fontWeights: FontWeightTokens;
  lineHeights: LineHeightTokens;
  letterSpacings: LetterSpacingTokens;
}

export interface ShadowTokens {
  none: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
}

export interface BreakpointTokens {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  '2xl': number;
}

export interface TransitionTokens {
  fast: string;
  normal: string;
  slow: string;
}

export interface ZIndexTokens {
  hide: number;
  base: number;
  dropdown: number;
  sticky: number;
  modal: number;
  popover: number;
  tooltip: number;
  toast: number;
}

export interface TokenSet {
  version: number;
  updated: string;
  accent: string;
  accentName: string;
  decision: string;
  mode: 'light' | 'dark';
  color: ColorTokens;
  spacing: SpacingTokens;
  radius: RadiusTokens;
  typography: TypographyTokens;
  shadows: ShadowTokens;
  breakpoints: BreakpointTokens;
  transitions: TransitionTokens;
  zIndex: ZIndexTokens;
}