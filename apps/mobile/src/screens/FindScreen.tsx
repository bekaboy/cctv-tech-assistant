import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';
import type { DeviceSummary, SearchResult } from '../catalogue/types';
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

export function FindScreen({
  onDevicePress,
  onScanPress,
  onSavedPress,
}: {
  onDevicePress: (publicId: string) => void;
  onScanPress: () => void;
  onSavedPress: () => void;
}) {
  const { locale } = useLocale();
  const { store, saved, recents, addRecent } = useCatalogue();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [shortcutDevices, setShortcutDevices] = useState<DeviceSummary[]>([]);
  const searchTimeout = useRef<NodeJS.Timeout>();

  const shortcutIds = useMemo(
    () => [...new Set([...recents.slice(0, 6), ...saved.slice(0, 6)])],
    [recents, saved],
  );

  useEffect(() => {
    if (!store || shortcutIds.length === 0) {
      setShortcutDevices([]);
      return;
    }
    let active = true;
    store
      .getDevices(shortcutIds)
      .then(devices => {
        if (active) setShortcutDevices(devices);
      })
      .catch(() => {
        if (active) setShortcutDevices([]);
      });
    return () => {
      active = false;
    };
  }, [store, shortcutIds]);

  const shortcutById = useMemo(
    () => new Map(shortcutDevices.map(device => [device.publicId, device])),
    [shortcutDevices],
  );
  const recentRows = recents
    .slice(0, 6)
    .map(publicId => shortcutById.get(publicId))
    .filter((device): device is DeviceSummary => Boolean(device));
  const savedRows = saved
    .slice(0, 6)
    .map(publicId => shortcutById.get(publicId))
    .filter((device): device is DeviceSummary => Boolean(device));

  const runSearch = useCallback(async (text: string) => {
    if (!store || !text.trim()) {
      setResults([]);
      setSearchError(false);
      return;
    }
    setLoading(true);
    setSearchError(false);
    try {
      const found = await store.search(text.trim(), { limit: 60 });
      setResults(found);
    } catch {
      setResults([]);
      setSearchError(true);
    } finally {
      setLoading(false);
    }
  }, [store]);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => runSearch(query), 180);
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [query, runSearch]);

  const handleChange = (text: string) => {
    setQuery(text);
    setSearchError(false);
  };

  const handleSubmit = () => {
    Keyboard.dismiss();
  };

  const handleScan = () => {
    Keyboard.dismiss();
    onScanPress();
  };

  const hasShortcuts = recents.length > 0 || saved.length > 0;

  return (
    <Page
      locale={locale}
      title={t(locale, 'findTitle')}
      subtitle={t(locale, 'findIntro')}
      contentStyle={{ paddingTop: 0 }}
    >
      <SearchField
        locale={locale}
        value={query}
        onChangeText={handleChange}
        placeholder={t(locale, 'searchPlaceholder')}
        label={t(locale, 'searchLabel')}
        onSubmit={handleSubmit}
      />

      <View style={{ marginTop: space.md, flexDirection: 'row', gap: space.xs, flexWrap: 'wrap' }}>
        <ActionButton
          locale={locale}
          label={t(locale, 'scanLabel')}
          variant="secondary"
          onPress={handleScan}
          icon="scan"
        />
      </View>

      <View style={{ marginTop: space.md }}>
        <AppText locale={locale} size={13} tone="tertiary">
          {t(locale, 'searchOfflineNote')}
        </AppText>
      </View>

      {recents.length > 0 && (
        <Section locale={locale} title={t(locale, 'recentlyViewed')} first={true}>
          {recentRows.map(device => (
            <DeviceRow
              key={device.publicId}
              locale={locale}
              device={device}
              onPress={() => {
                onDevicePress(device.publicId);
                addRecent(device.publicId);
              }}
            />
          ))}
        </Section>
      )}

      {saved.length > 0 && (
        <Section locale={locale} title={t(locale, 'savedShortcut')} first={!recents.length}>
          {savedRows.map(device => (
            <DeviceRow
              key={device.publicId}
              locale={locale}
              device={device}
              onPress={() => {
                onDevicePress(device.publicId);
                addRecent(device.publicId);
              }}
            />
          ))}
          <ActionButton
            locale={locale}
            label={t(locale, 'viewAll')}
            variant="quiet"
            onPress={onSavedPress}
          />
        </Section>
      )}

      {query.trim() && (
        <Section locale={locale} title={`${results.length} ${t(locale, 'results')}`} first={!hasShortcuts}>
          {searchError ? (
            <View style={{ paddingVertical: space.md }}>
              <AppText locale={locale} size={14} tone="danger" accessibilityLiveRegion="polite">
                {t(locale, 'searchFailed')}
              </AppText>
              <View style={{ marginTop: space.sm, alignSelf: 'flex-start' }}>
                <ActionButton
                  locale={locale}
                  label={t(locale, 'retry')}
                  variant="quiet"
                  onPress={() => runSearch(query)}
                />
              </View>
            </View>
          ) : loading ? (
            <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
              <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'loading')}</AppText>
            </View>
          ) : results.length === 0 ? (
            <EmptyState
              locale={locale}
              title={t(locale, 'noResultsTitle')}
              body={t(locale, 'noResultsBody')}
            />
          ) : (
            results.map(device => (
              <DeviceRow
                key={device.publicId}
                locale={locale}
                device={device}
                onPress={() => {
                  onDevicePress(device.publicId);
                  addRecent(device.publicId);
                }}
              />
            ))
          )}
        </Section>
      )}

      {!query.trim() && !hasShortcuts && (
        <View style={{ marginTop: space.xl }}>
          <AppText locale={locale} size={13} weight="medium" style={{ marginBottom: space.xs }}>
            {t(locale, 'searchExamples')}
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
            {[
              t(locale, 'exampleQueryOne'),
              t(locale, 'exampleQueryTwo'),
              t(locale, 'exampleQueryThree'),
            ].map((ex, i) => (
              <ActionButton
                key={i}
                locale={locale}
                label={ex}
                variant="quiet"
                onPress={() => setQuery(ex)}
              />
            ))}
          </View>
        </View>
      )}
    </Page>
  );
}

