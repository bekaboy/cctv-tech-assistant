import { Pressable } from 'react-native';
import type { Locale } from '../i18n';
import { radii, space, useTheme } from '../theme';
import { AppText } from './AppText';

export interface ActionButtonProps {
  locale: Locale;
  label: string;
  variant?: 'primary' | 'secondary';
  onPress: () => void;
}

export function ActionButton({ locale, label, variant = 'primary', onPress }: ActionButtonProps) {
  const { color } = useTheme();
  const primary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 48,
        justifyContent: 'center',
        alignItems: primary ? 'center' : 'flex-start',
        paddingHorizontal: primary ? space.md : space.xxs,
        borderRadius: primary ? radii.sm : 0,
        backgroundColor: primary ? color.brand : 'transparent',
        opacity: pressed ? 0.82 : 1,
      })}
    >
      <AppText
        locale={locale}
        size={16}
        weight="medium"
        tone={primary ? 'inverse' : 'brand'}
        style={primary ? undefined : { textDecorationLine: 'underline' }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
