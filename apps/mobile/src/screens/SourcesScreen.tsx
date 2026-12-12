import { useCallback, useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import type { SourceRecord } from '../catalogue/types';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { EmptyState } from '../components/EmptyState';
import { Page } from '../components/Page';
import { Section , KeyValueRow } from '../components/Section';
import { t } from '../i18n';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { space, useTheme } from '../theme';
import { openExternal } from '../utils/openExternal';

export function SourcesScreen({ onBack }: { onBack: () => void }) {
  const { locale } = useLocale();
  const { store, sources } = useCatalogue();
  const { color } = useTheme();
  const [sourceList, setSourceList] = useState<SourceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (!store) return;
    setLoading(true);
    setError(false);
    try {
      const list = await sources();
      setSourceList(list);
    } catch {
      setError(true);
      setSourceList([]);
    } finally {
      setLoading(false);
    }
  }, [store, sources]);

  useEffect(() => {
    load();
  }, [load]);

  const openUrl = async (url: string) => {
    const opened = await openExternal(url);
    if (!opened) Alert.alert(t(locale, 'linkOpenFailed'));
  };

  if (loading) {
    return (
      <Page locale={locale} title={t(locale, 'sourcesTitle')} onBack={onBack}>
        <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
          <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'loading')}</AppText>
        </View>
      </Page>
    );
  }

  if (error) {
    return (
      <Page locale={locale} title={t(locale, 'sourcesTitle')} onBack={onBack}>
        <EmptyState
          locale={locale}
          title={t(locale, 'sourcesLoadFailed')}
          body={t(locale, 'sourcesIntro')}
          actionLabel={t(locale, 'retry')}
          onAction={load}
        />
      </Page>
    );
  }

  return (
    <Page locale={locale} title={t(locale, 'sourcesTitle')} subtitle={t(locale, 'sourcesIntro')} onBack={onBack}>
      {sourceList.length === 0 ? (
        <EmptyState locale={locale} title={t(locale, 'noSources')} body={t(locale, 'missingFieldsBody')} />
      ) : (
        sourceList.map(source => (
          <Section key={source.id} locale={locale} title={source.title} first={source.id === sourceList[0].id}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.sm, alignItems: 'center' }}>
              <AppText
                locale={locale}
                size={11}
                weight="medium"
                tone={source.bundled ? 'brand' : 'secondary'}
              >
                {source.bundled ? t(locale, 'bundled') : t(locale, 'linkOnly')}
              </AppText>
              <View style={{ width: 1, height: 12, backgroundColor: color.borderSubtle }} />
              <AppText locale={locale} size={11} tone="tertiary">{source.licence}</AppText>
            </View>
            <KeyValueRow locale={locale} label={t(locale, 'attribution')} value={source.attribution} />
            {source.note && <KeyValueRow locale={locale} label={t(locale, 'sourceNote')} value={source.note} />}
            {source.url && (
              <ActionButton
                locale={locale}
                label={t(locale, 'openSource')}
                variant="secondary"
                onPress={() => openUrl(source.url)}
              />
            )}
            <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
              {source.bundled ? t(locale, 'sourceBundledBody') : t(locale, 'sourceLinkOnlyBody')}
            </AppText>
          </Section>
        ))
      )}
    </Page>
  );
}
