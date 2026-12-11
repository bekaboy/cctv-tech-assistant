import { Pressable, ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { t, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

/**
 * A single mobile page frame. The header stays fixed; content scrolls. On wide
 * web previews the column is capped so text lines stay readable.
 */
export function Page({
  locale,
  title,
  subtitle,
  onBack,
  children,
  scroll = true,
  contentStyle,
}: {
  locale: Locale;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
}) {
  const { color } = useTheme();

  const header = (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: color.borderSubtle,
        backgroundColor: color.bg,
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: 880,
          alignSelf: 'center',
          paddingHorizontal: space.md,
          paddingTop: onBack ? space.xxs : space.lg,
          paddingBottom: space.sm,
        }}
      >
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(locale, 'back')}
            onPress={onBack}
            hitSlop={8}
            style={({ pressed }) => ({
              minHeight: 44,
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: space.xxs,
              opacity: pressed ? 0.65 : 1,
            })}
          >
            <Icon name="chevron-left" size={18} color={color.brand} />
            <AppText locale={locale} size={14} weight="medium" tone="brand">
              {t(locale, 'back')}
            </AppText>
          </Pressable>
        ) : null}
        <AppText
          accessibilityRole="header"
          locale={locale}
          size={onBack ? 22 : 27}
          weight="semibold"
          style={{ marginTop: onBack ? 0 : space.xs }}
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText
            locale={locale}
            size={13}
            tone="secondary"
            style={{ marginTop: space.xxs, maxWidth: 620 }}
          >
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </View>
  );

  if (!scroll) {
    return (
      <View style={{ flex: 1, backgroundColor: color.bg }}>
        {header}
        <View style={[{ flex: 1, width: '100%', maxWidth: 880, alignSelf: 'center' }, contentStyle]}>
          {children}
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      {header}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          width: '100%',
          maxWidth: 880,
          alignSelf: 'center',
          paddingHorizontal: space.md,
          paddingTop: space.md,
          paddingBottom: space['3xl'],
          ...contentStyle,
        }}
      >
        {children}
      </ScrollView>
    </View>
  );
}

export function TabFrame({
  locale,
  title,
  subtitle,
  children,
  footer,
}: {
  locale: Locale;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <Page locale={locale} title={title} subtitle={subtitle} scroll={false} contentStyle={{ flex: 1 }}>
        {children}
      </Page>
      {footer}
    </SafeAreaView>
  );
}
