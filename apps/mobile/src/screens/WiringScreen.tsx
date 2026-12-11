import { useCallback } from 'react';
import { View } from 'react-native';
import { t, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { AppText } from '../components/AppText';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { ActionButton } from '../components/ActionButton';
import { WiringPlate } from '../components/WiringPlate';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';

export function WiringScreen({
  kind,
  onBack,
}: {
  kind: 'poe' | 'analog' | 'network';
  onBack: () => void;
}) {
  const { locale } = useLocale();
  const { color } = useTheme();

  const title = kind === 'poe' ? t(locale, 'wiringPoePlate') : kind === 'analog' ? t(locale, 'wiringAnalogPlate') : t(locale, 'wiringNetworkPlate');

  return (
    <Page locale={locale} title={title} onBack={onBack}>
      <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
        {t(locale, 'wiringIntro')}
      </AppText>

      <Section locale={locale} title={t(locale, 'wiringSafety')} first={true}>
        <AppText locale={locale} size={13} tone="secondary">{t(locale, 'wiringSafetyBody')}</AppText>
      </Section>

      <Section locale={locale} title={t(locale, 'wiringCheckLabel')}>
        <WiringPlate kind={kind} />
      </Section>

      <View style={{ marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: color.borderSubtle }}>
        <View style={{ flexDirection: 'row', gap: space.sm, marginBottom: space.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View style={{ width: 16, height: 2, backgroundColor: color.brand }} />
            <AppText locale={locale} size={12} tone="tertiary">{t(locale, 'wiringLegendPower')}</AppText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View style={{ width: 16, height: 2, backgroundColor: color.text2 }} />
            <AppText locale={locale} size={12} tone="tertiary">{t(locale, 'wiringLegendData')}</AppText>
          </View>
        </View>
        <ActionButton locale={locale} label={t(locale, 'wiringOpenGuide')} variant="secondary" onPress={() => { /* would navigate to guide */ }} />
      </View>
    </Page>
  );
}
