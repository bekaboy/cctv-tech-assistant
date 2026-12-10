import { ScrollView, View } from 'react-native';
import { AppText } from '../components/AppText';
import { LocaleSwitch } from '../components/LocaleSwitch';
import { SignatureRule } from '../components/SignatureRule';
import { t, type Locale } from '../i18n';
import { space, useTheme } from '../theme';

function Block({ locale, label, children }: { locale: Locale; label: string; children: string }) {
  const { color } = useTheme();
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: color.borderSubtle,
        paddingVertical: space.md,
      }}
    >
      <AppText locale={locale} size={13} weight="medium" tone="secondary">
        {label}
      </AppText>
      <AppText locale={locale} size={15} style={{ marginTop: space.xxs, maxWidth: 560 }}>
        {children}
      </AppText>
    </View>
  );
}

export function MoreScreen({
  locale,
  onLocaleChange,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  return (
    <ScrollView
      contentContainerStyle={{
        width: '100%',
        maxWidth: 720,
        alignSelf: 'center',
        paddingHorizontal: space.md,
        paddingTop: space.lg,
        paddingBottom: space['3xl'],
      }}
    >
      <AppText locale={locale} size={13} weight="medium" tone="secondary">
        {t(locale, 'languageLabel')}
      </AppText>
      <View style={{ marginTop: space.xxs }}>
        <LocaleSwitch locale={locale} onChange={onLocaleChange} />
      </View>

      <SignatureRule offset={space.lg} />

      <Block locale={locale} label={t(locale, 'storageLabel')}>
        {t(locale, 'storageBody')}
      </Block>

      <Block locale={locale} label={t(locale, 'dataSafetyLabel')}>
        {t(locale, 'dataSafetyBody')}
      </Block>

      <Block locale={locale} label={t(locale, 'buildLabel')}>
        {t(locale, 'buildValue')}
      </Block>
    </ScrollView>
  );
}
