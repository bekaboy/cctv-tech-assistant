import { Pressable, View, type GestureResponderEvent } from 'react-native';
import type { DeviceSummary } from '../catalogue/types';
import { categoryLabel, kindLabel, statusLabel, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { AppText } from './AppText';
import { DeviceDrawing } from './DeviceDrawing';
import { Icon } from './Icon';

export function DeviceRow({
  locale,
  device,
  onPress,
  showKind = false,
  onRemove,
  removeLabel,
}: {
  locale: Locale;
  device: DeviceSummary;
  onPress: () => void;
  showKind?: boolean;
  onRemove?: () => void;
  removeLabel?: string;
}) {
  const { color } = useTheme();
  const status = statusLabel(locale, device.status);
  const detail = [
    device.brand,
    showKind ? kindLabel(locale, device.kind) : categoryLabel(locale, device.category),
    status,
  ]
    .filter(Boolean)
    .join(' · ');

  const handleRemove = (event: GestureResponderEvent) => {
    event.stopPropagation();
    onRemove?.();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${device.title}, ${detail}`}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.62 : 1 })}
    >
      <View
        style={{
          minHeight: 68,
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: space.xs,
          borderBottomWidth: 1,
          borderBottomColor: color.borderSubtle,
        }}
      >
        <View style={{ width: 52, marginRight: space.xs, alignItems: 'flex-start' }}>
          <DeviceDrawing kind={device.kind} category={device.category} width={48} height={32} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText locale={locale} size={15} weight="medium" latinOnly numberOfLines={1}>
            {device.model}
          </AppText>
          <AppText locale={locale} size={12} tone="tertiary" numberOfLines={1} style={{ marginTop: 2 }}>
            {detail}
          </AppText>
        </View>
        <View style={{ marginLeft: space.xs, alignItems: 'center', flexDirection: 'row', gap: 4 }}>
          {device.sourceCount > 0 ? (
            <AppText locale={locale} size={11} tone="tertiary" tabular>
              {device.sourceCount}
            </AppText>
          ) : null}
          {onRemove ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={removeLabel}
              hitSlop={6}
              onPress={handleRemove}
              style={({ pressed }) => ({
                width: 48,
                height: 48,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.55 : 1,
              })}
            >
              <Icon name="close" size={16} color={color.text3} />
            </Pressable>
          ) : null}
          <Icon name="chevron-right" size={16} color={color.text3} />
        </View>
      </View>
    </Pressable>
  );
}
