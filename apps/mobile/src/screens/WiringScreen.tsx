import { View } from 'react-native';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { WiringPlate } from '../components/WiringPlate';
import { t } from '../i18n';
import { useLocale } from '../state/LocaleProvider';
import { space, useTheme } from '../theme';

export function WiringScreen({
  kind,
  onBack,
  onGuidePress,
}: {
  kind: 'poe' | 'analog' | 'network';
  onBack: () => void;
  onGuidePress: () => void;
}) {
  const { locale } = useLocale();
  const { color } = useTheme();

  const title = kind === 'poe' ? t(locale, 'wiringPoePlate') : kind === 'analog' ? t(locale, 'wiringAnalogPlate') : t(locale, 'wiringNetworkPlate');
  const caption = kind === 'poe' ? t(locale, 'wiringPoeCaption') : kind === 'analog' ? t(locale, 'wiringAnalogCaption') : t(locale, 'wiringNetworkCaption');

  return (
    <Page locale={locale} title={title} onBack={onBack}>
      <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
        {t(locale, 'wiringIntro')}
      </AppText>

      <Section locale={locale} title={t(locale, 'wiringSafety')} first={true}>
        <AppText locale={locale} size={13} tone="secondary">{t(locale, 'wiringSafetyBody')}</AppText>
      </Section>

      <Section locale={locale} title={t(locale, 'wiringCheckLabel')}>
        <WiringPlate kind={kind} locale={locale} />
        <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
          {caption}
        </AppText>
      </Section>

      <View style={{ marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: color.borderSubtle }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View style={{ width: 16, height: 2, backgroundColor: color.brand }} />
            <AppText locale={locale} size={12} tone="tertiary">{t(locale, 'wiringLegendPower')}</AppText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View style={{ width: 16, height: 2, backgroundColor: color.text2 }} />
            <AppText locale={locale} size={12} tone="tertiary">{t(locale, 'wiringLegendData')}</AppText>
          </View>
        </View>
        <ActionButton locale={locale} label={t(locale, 'wiringOpenGuide')} variant="secondary" onPress={onGuidePress} />
      </View>
    </Page>
  );
}
