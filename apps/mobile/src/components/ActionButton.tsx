import { Pressable, View, type ViewStyle } from 'react-native';
import type { Locale } from '../i18n';
import { radii, space, useTheme } from '../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface ActionButtonProps {
  locale: Locale;
  label: string;
  variant?: 'primary' | 'secondary' | 'quiet';
  onPress: () => void;
  disabled?: boolean;
  icon?: IconName;
  style?: ViewStyle;
}

export function ActionButton({
  locale,
  label,
  variant = 'primary',
  onPress,
  disabled = false,
  icon,
  style,
}: ActionButtonProps) {
  const { color } = useTheme();
  const primary = variant === 'primary';
  const secondary = variant === 'secondary';

  const textTone = primary ? 'inverse' : 'brand';
  const iconColor = primary ? color.onBrand : color.brand;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 48,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: space.xs,
          paddingHorizontal: secondary ? space.md : space.sm,
          borderRadius: secondary ? radii.sm : 0,
          borderWidth: secondary ? 1 : 0,
          borderColor: secondary ? color.borderControl : 'transparent',
          backgroundColor: primary ? color.brand : 'transparent',
        },
        style,
        { opacity: disabled ? 0.45 : pressed ? 0.75 : 1 },
      ]}
    >
      {icon ? <Icon name={icon} size={18} color={iconColor} /> : null}
      <View>
        <AppText locale={locale} size={15} weight="medium" tone={textTone}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}
