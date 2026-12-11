import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';
import { t, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { AppText } from '../components/AppText';
import { DeviceRow } from '../components/DeviceRow';
import { EmptyState } from '../components/EmptyState';
import { Page } from '../components/Page';
import { SearchField } from '../components/SearchField';
import { Section } from '../components/Section';
import { ActionButton } from '../components/ActionButton';
import { Icon } from '../components/Icon';

export function FindScreen({
  onDevicePress,
  onScanPress,
}: {
  onDevicePress: (publicId: string) => void;
  onScanPress: () => void;
}) {
  const { locale } = useLocale();
  const { store, meta, saved, recents, addRecent, isSaved, toggleSaved } = useCatalogue();
  const { color } = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<import('../catalogue/types').SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout>();

  const runSearch = useCallback(async (text: string) => {
    if (!store || !text.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const found = await store.search(text.trim(), { limit: 60 });
      setResults(found);
    } catch {
      setResults([]);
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
    setFocused(true);
  };

  const handleSubmit = () => {
    Keyboard.dismiss();
    setFocused(false);
  };

  const handleScan = () => {
    Keyboard.dismiss();
    onScanPress();
  };

  const isSavedLocal = isSaved ?? ((id: string) => saved.includes(id));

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
        autoFocus={!focused}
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
        <Section
          locale={locale}
          title={t(locale, 'recentlyViewed')}
          first={true}
        >
          {recents.slice(0, 6).map(publicId => (
            <RecentsDeviceRow
              key={publicId}
              locale={locale}
              publicId={publicId}
              onPress={() => {
                onDevicePress(publicId);
                addRecent(publicId);
              }}
            />
          ))}
        </Section>
      )}

      {saved.length > 0 && (
        <Section locale={locale} title={t(locale, 'savedShortcut')}>
          {saved.slice(0, 6).map(publicId => (
            <RecentsDeviceRow
              key={publicId}
              locale={locale}
              publicId={publicId}
              onPress={() => {
                onDevicePress(publicId);
                addRecent(publicId);
              }}
            />
          ))}
          <ActionButton
            locale={locale}
            label={t(locale, 'viewAll')}
            variant="quiet"
            onPress={() => {
              // Handled by tab bar
            }}
          />
        </Section>
      )}

      {query.trim() && (
        <Section locale={locale} title={`${results.length} ${t(locale, 'results')}`} first={!recents.length && !saved.length}>
          {loading ? (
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

      {!query.trim() && !loading && results.length === 0 && (
        <View style={{ marginTop: space.lg }}>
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

      {!query.trim() && !recents.length && !saved.length && (
        <EmptyState
          locale={locale}
          title={t(locale, 'findTitle')}
          body={t(locale, 'findIntro')}
        />
      )}
    </Page>
  );
}

function RecentsDeviceRow({
  locale,
  publicId,
  onPress,
}: {
  locale: Locale;
  publicId: string;
  onPress: () => void;
}) {
  const { store } = useCatalogue();
  const [device, setDevice] = useState<import('../catalogue/types').DeviceSummary | null>(null);

  useEffect(() => {
    if (!store) return;
    store.getDevices([publicId]).then(devices => {
      if (devices.length > 0) setDevice(devices[0]);
    });
  }, [store, publicId]);

  if (!device) {
    return (
      <View style={{ minHeight: 68, paddingVertical: space.xs }}>
        <AppText locale={locale} size={15} tone="tertiary">{publicId}</AppText>
      </View>
    );
  }

  return <DeviceRow locale={locale} device={device} onPress={onPress} />;
}
