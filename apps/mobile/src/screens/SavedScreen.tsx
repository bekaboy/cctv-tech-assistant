import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { t, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { AppText } from '../components/AppText';
import { DeviceRow } from '../components/DeviceRow';
import { EmptyState } from '../components/EmptyState';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { ActionButton } from '../components/ActionButton';

export function SavedScreen({
  onDevicePress,
}: {
  onDevicePress: (publicId: string) => void;
}) {
  const { locale } = useLocale();
  const { store, saved, recents, addRecent, toggleSaved, isSaved } = useCatalogue();
  const { color } = useTheme();
  const [savedDevices, setSavedDevices] = useState<import('../catalogue/types').DeviceSummary[]>([]);
  const [loading, setLoading] = useState(false);

  const loadSaved = useCallback(async () => {
    if (!store || saved.length === 0) {
      setSavedDevices([]);
      return;
    }
    setLoading(true);
    try {
      const devices = await store.getDevices(saved);
      setSavedDevices(devices);
    } catch {
      setSavedDevices([]);
    } finally {
      setLoading(false);
    }
  }, [store, saved]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const handleRemove = (publicId: string) => {
    toggleSaved(publicId);
  };

  return (
    <Page locale={locale} title={t(locale, 'savedTitle')} subtitle={t(locale, 'savedIntro')}>
      {loading ? (
        <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
          <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'loading')}</AppText>
        </View>
      ) : savedDevices.length === 0 ? (
        <EmptyState
          locale={locale}
          title={t(locale, 'savedEmptyTitle')}
          body={t(locale, 'savedEmptyBody')}
          actionLabel={t(locale, 'savedBrowse')}
          onAction={() => {
            // Navigation to Library tab
          }}
        />
      ) : (
        <>
          <Section locale={locale} title={`${savedDevices.length} ${t(locale, 'devices')}`} first={true}>
            {savedDevices.map(device => (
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
          <View style={{ marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: color.borderSubtle }}>
            <AppText locale={locale} size={13} tone="tertiary">
              {t(locale, 'savedOnDevice')}
            </AppText>
          </View>
        </>
      )}

      {recents.length > 0 && (
        <Section locale={locale} title={t(locale, 'recentsTitle')}>
          {recents.slice(0, 10).map(publicId => (
            <DeviceRow
              key={publicId}
              locale={locale}
              device={{ id: 0, publicId, kind: 'camera', category: '', brand: '', brandNorm: '', model: '', modelNorm: '', title: '', series: null, status: null, releaseYear: null, endSaleYear: null, endSupportYear: null, lastVerified: null, sourceUrl: null, sourceCount: 0, completeness: 0, stale: false, categoryNote: null, dataset: '' }}
              onPress={() => {
                onDevicePress(publicId);
                addRecent(publicId);
              }}
            />
          ))}
        </Section>
      )}
    </Page>
  );
}
