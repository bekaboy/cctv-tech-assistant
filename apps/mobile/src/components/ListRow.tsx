import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export function ListRow({
  locale,
  title,
  detail,
  value,
  leading,
  onPress,
  titleLatin = false,
  detailLatin = false,
  valueLatin = false,
  titleSize = 15,
}: {
  locale: Locale;
  title: string;
  detail?: string;
  value?: string;
  leading?: ReactNode;
  onPress?: () => void;
  titleLatin?: boolean;
  detailLatin?: boolean;
  valueLatin?: boolean;
  titleSize?: number;
}) {
  const { color } = useTheme();
  const content = (
    <View
      style={{
        minHeight: 60,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: space.sm,
        borderBottomWidth: 1,
        borderBottomColor: color.borderSubtle,
      }}
    >
      {leading ? (
        <View style={{ width: 48, marginRight: space.sm, alignItems: 'flex-start' }}>{leading}</View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText locale={locale} size={titleSize} weight="medium" latinOnly={titleLatin} numberOfLines={2}>
          {title}
        </AppText>
        {detail ? (
          <AppText
            locale={locale}
            size={12}
            tone="tertiary"
            latinOnly={detailLatin}
            numberOfLines={2}
            style={{ marginTop: 2 }}
          >
            {detail}
          </AppText>
        ) : null}
      </View>
      {value ? (
        <AppText
          locale={locale}
          size={12}
          tone="tertiary"
          latinOnly={valueLatin}
          tabular
          numberOfLines={1}
          style={{ marginLeft: space.sm }}
        >
          {value}
        </AppText>
      ) : null}
      {onPress ? (
        <View style={{ marginLeft: space.xs }}>
          <Icon name="chevron-right" size={16} color={color.text3} />
        </View>
      ) : null}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detail ? `${title}, ${detail}` : title}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.62 : 1 })}
    >
      {content}
    </Pressable>
  );
}
