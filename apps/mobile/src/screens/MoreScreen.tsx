import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Platform, View } from 'react-native';
import { t, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { AppText } from '../components/AppText';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { ActionButton } from '../components/ActionButton';
import { KeyValueRow } from '../components/Section';
import { LocaleSwitch } from '../components/LocaleSwitch';

export function MoreScreen({
  locale,
  onLocaleChange,
  onSourcesPress,
  onWiringPress,
  onGuidesPress,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onSourcesPress: () => void;
  onWiringPress: (kind: 'poe' | 'analog' | 'network') => void;
  onGuidesPress: () => void;
}) {
  const { meta } = useCatalogue();
  const { color } = useTheme();
  const [versionInfo, setVersionInfo] = useState<string>('');

  useEffect(() => {
    if (meta) {
      const lines = [
        `${t(locale, 'catalogueVersionLabel')}: ${meta.version}`,
        `${t(locale, 'catalogueBuiltLabel')}: ${meta.builtAt.slice(0, 10)}`,
        `${t(locale, 'catalogueDevicesLabel')}: ${meta.counts.total.toLocaleString()}`,
        `${t(locale, 'catalogueBrandsLabel')}: ${meta.brandCount}`,
        `${t(locale, 'catalogueSchemaLabel')}: v${meta.schemaVersion}`,
      ];
      setVersionInfo(lines.join('\n'));
    }
  }, [meta, locale]);

  const openUrl = useCallback(async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(t(locale, 'loadFailed'));
    }
  }, [locale]);

  return (
    <Page locale={locale} title={t(locale, 'moreTitle')} subtitle={t(locale, 'moreIntro')}>
      <Section locale={locale} title={t(locale, 'languageLabel')} first={true}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
          {t(locale, 'languageBody')}
        </AppText>
        <LocaleSwitch locale={locale} onChange={onLocaleChange} />
      </Section>

      {meta && (
        <Section locale={locale} title={t(locale, 'catalogueSection')}>
          <AppText locale={locale} size={13} style={{ lineHeight: 20 }}>
            {versionInfo}
          </AppText>
          <ActionButton locale={locale} label={t(locale, 'viewSources')} variant="secondary" onPress={onSourcesPress} />
        </Section>
      )}

      <Section locale={locale} title={t(locale, 'dataSection')}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.xs }}>
          {t(locale, 'dataBody')}
        </AppText>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.xs }}>
          • {t(locale, 'dataCredentials')}
        </AppText>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.xs }}>
          • {t(locale, 'dataPrices')}
        </AppText>
        <AppText locale={locale} size={13} tone="secondary">
          • {t(locale, 'dataSources')}
        </AppText>
        <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.md }}>
          {t(locale, 'translationNote')}
        </AppText>
        <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
          {t(locale, 'catalogueWarning')}
        </AppText>
      </Section>

      <Section locale={locale} title={t(locale, 'sourcesSection')}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
          {t(locale, 'sourcesBody')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
          <ActionButton locale={locale} label={t(locale, 'toolWiring')} variant="secondary" onPress={() => onWiringPress('poe')} />
          <ActionButton locale={locale} label={t(locale, 'guidesTitle')} variant="secondary" onPress={onGuidesPress} />
          <ActionButton locale={locale} label={t(locale, 'viewSources')} variant="secondary" onPress={onSourcesPress} />
        </View>
      </Section>

      <Section locale={locale} title={t(locale, 'aboutSection')}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
          {t(locale, 'aboutBody')}
        </AppText>
        <AppText locale={locale} size={12} tone="tertiary" style={{ marginBottom: space.xs }}>
          {t(locale, 'aboutLicence')}
        </AppText>
        {Platform.OS === 'web' && (
          <AppText locale={locale} size={12} tone="tertiary" style={{ marginBottom: space.sm }}>
            {t(locale, 'webPreviewNote')}
          </AppText>
        )}
        <ActionButton locale={locale} label={t(locale, 'openSourceLicences')} variant="quiet" onPress={() => openUrl('https://github.com/ch-bas/cctv-camera-database/blob/main/LICENSE')} />
      </Section>
    </Page>
  );
}
