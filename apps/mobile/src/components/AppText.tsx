import { useMemo } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import type { Locale } from '../i18n';
import { useTheme, useType, type TypeWeight } from '../theme';

type Tone =
  'primary' | 'secondary' | 'tertiary' | 'disabled' | 'inverse' | 'brand' | 'danger' | 'warning';

export interface AppTextProps extends TextProps {
  locale: Locale;
  size: number;
  tone?: Tone;
  weight?: TypeWeight;
  latinOnly?: boolean;
  tabular?: boolean;
  style?: TextStyle | TextStyle[];
}

export function AppText({
  locale,
  size,
  tone = 'primary',
  weight = 'regular',
  latinOnly = false,
  tabular = false,
  style,
  children,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const type = useType(locale);
  const toneColor = useMemo(
    () =>
      ({
        primary: theme.color.text1,
        secondary: theme.color.text2,
        tertiary: theme.color.text3,
        disabled: theme.color.textDisabled,
        inverse: theme.color.textInverse,
        brand: theme.color.brand,
        danger: theme.color.danger,
        warning: theme.color.warning,
      })[tone],
    [theme, tone]
  );

  return (
    <Text
      {...rest}
      allowFontScaling={false}
      style={[type(size, { weight, latinOnly, tabular }), { color: toneColor }, style]}
    >
      {children}
    </Text>
  );
}
