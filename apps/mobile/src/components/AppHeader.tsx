import { Pressable, View } from 'react-native';
import { t, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { AppText } from './AppText';
import { StatusDot } from './StatusDot';

export function AppHeader({
  locale,
  title,
  jobReference,
  onBack,
}: {
  locale: Locale;
  title: string;
  jobReference?: string;
  onBack?: () => void;
}) {
  const { color } = useTheme();

  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: color.borderSubtle,
        paddingHorizontal: space.md,
        paddingTop: onBack ? space.xxs : space.sm,
        paddingBottom: space.xs,
        backgroundColor: color.bg,
      }}
    >
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(locale, 'back')}
          onPress={onBack}
          style={({ pressed }) => ({
            minHeight: 44,
            justifyContent: 'center',
            alignSelf: 'flex-start',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <AppText locale={locale} size={14} weight="medium" tone="brand">
            {t(locale, 'back')}
          </AppText>
        </Pressable>
      ) : null}

      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          columnGap: space.sm,
          rowGap: space.xxs,
        }}
      >
        <AppText accessibilityRole="header" locale={locale} size={20} weight="semibold">
          {title}
        </AppText>
        {jobReference ? (
          <AppText locale={locale} size={13} weight="medium" tone="secondary" tabular latinOnly>
            {jobReference}
          </AppText>
        ) : null}
      </View>

      <View
        style={{
          marginTop: space.xxs,
          flexDirection: 'row',
          alignItems: 'flex-start',
          columnGap: space.xs,
        }}
      >
        <View style={{ paddingTop: 6 }}>
          <StatusDot tone="neutral" />
        </View>
        <AppText locale={locale} size={12} tone="tertiary" style={{ flexShrink: 1 }}>
          {`${t(locale, 'localOnly')} · ${t(locale, 'syncNotConfigured')}`}
        </AppText>
      </View>
    </View>
  );
}
