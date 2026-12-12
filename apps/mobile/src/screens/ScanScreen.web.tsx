import { useCallback, useState } from 'react';
import { Keyboard, View } from 'react-native';
import { extractModelCandidates } from '../catalogue/search';
import type { SearchResult } from '../catalogue/types';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { DeviceRow } from '../components/DeviceRow';
import { EmptyState } from '../components/EmptyState';
import { Page } from '../components/Page';
import { SearchField } from '../components/SearchField';
import { Section } from '../components/Section';
import { t } from '../i18n';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { space } from '../theme';

/**
 * Web build: manual entry only. The native screen imports expo-camera, whose web
 * QR worker downloads jsQR from a CDN. This file deliberately avoids that
 * import so the offline build never requests a remote script.
 */
export function ScanScreen({
  onBack,
  onDevicePress,
}: {
  onBack: () => void;
  onDevicePress: (publicId: string) => void;
}) {
  const { locale } = useLocale();
  const { store, addRecent } = useCatalogue();
  const [manualQuery, setManualQuery] = useState('');
  const [searchedQuery, setSearchedQuery] = useState('');
  const [candidates, setCandidates] = useState<string[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState(false);

  const runSearch = useCallback(
    async (raw: string) => {
      if (!store) return;
      const text = raw.trim();
      if (!text) return;
      setSearching(true);
      setSearchError(false);
      setSearched(true);
      setSearchedQuery(text);
      try {
        const extracted = extractModelCandidates(text);
        const searchTerms = extracted.length > 0 ? extracted.slice(0, 3) : [text];
        const allResults: SearchResult[] = [];
        for (const term of searchTerms) {
          const found = await store.search(term, { limit: 10 });
          allResults.push(...found);
        }
        const unique = new Map(allResults.map(result => [result.publicId, result])).values();
        setResults([...unique].slice(0, 20));
        setCandidates(extracted);
      } catch {
        setResults([]);
        setCandidates([]);
        setSearchError(true);
      } finally {
        setSearching(false);
      }
    },
    [store],
  );

  const handleSearch = () => {
    if (!manualQuery.trim()) return;
    Keyboard.dismiss();
    void runSearch(manualQuery);
  };

  const handleResultPress = (publicId: string) => {
    onDevicePress(publicId);
    addRecent(publicId);
  };

  return (
    <Page
      locale={locale}
      title={t(locale, 'scanTitle')}
      subtitle={t(locale, 'scanWebNote')}
      onBack={onBack}
    >
      <AppText locale={locale} size={12} tone="tertiary" style={{ maxWidth: 560 }}>
        {t(locale, 'scanPrivacy')}
      </AppText>

      <View style={{ marginTop: space.md }}>
        <SearchField
          locale={locale}
          value={manualQuery}
          onChangeText={setManualQuery}
          placeholder={t(locale, 'scanManualPlaceholder')}
          label={t(locale, 'scanManualLabel')}
          onSubmit={handleSearch}
        />
        <View style={{ alignSelf: 'flex-start', marginTop: space.xs }}>
          <ActionButton
            locale={locale}
            label={t(locale, 'scanAction')}
            onPress={handleSearch}
            disabled={!manualQuery.trim()}
          />
        </View>
      </View>

      {searchedQuery ? (
        <AppText locale={locale} size={12} tone="tertiary" latinOnly style={{ marginTop: space.md }}>
          {`${t(locale, 'scanManualLabel')}: ${searchedQuery}`}
        </AppText>
      ) : null}
      {candidates.length > 0 ? (
        <AppText locale={locale} size={12} tone="tertiary" latinOnly style={{ marginTop: space.xs }}>
          {`${t(locale, 'searchExamples')}: ${candidates.join(', ')}`}
        </AppText>
      ) : null}

      {searchError ? (
        <View style={{ marginTop: space.md }}>
          <AppText locale={locale} size={13} tone="danger" accessibilityLiveRegion="polite">
            {t(locale, 'searchFailed')}
          </AppText>
          <View style={{ alignSelf: 'flex-start', marginTop: space.xs }}>
            <ActionButton
              locale={locale}
              label={t(locale, 'retry')}
              variant="quiet"
              onPress={() => void runSearch(searchedQuery || manualQuery)}
            />
          </View>
        </View>
      ) : null}

      {!searchError && searching ? (
        <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
          <AppText locale={locale} size={14} tone="tertiary">
            {t(locale, 'loading')}
          </AppText>
        </View>
      ) : null}

      {!searchError && !searching && searched ? (
        results.length === 0 ? (
          <EmptyState
            locale={locale}
            title={t(locale, 'scanNoCandidatesTitle')}
            body={t(locale, 'scanNoCandidatesBody')}
          />
        ) : (
          <Section locale={locale} title={t(locale, 'scanResultTitle')}>
            {results.map(device => (
              <DeviceRow
                key={device.publicId}
                locale={locale}
                device={device}
                onPress={() => handleResultPress(device.publicId)}
              />
            ))}
          </Section>
        )
      ) : null}
    </Page>
  );
}
