import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import type { DeviceSummary } from '../catalogue/types';
import { AppText } from '../components/AppText';
import { DeviceRow } from '../components/DeviceRow';
import { EmptyState } from '../components/EmptyState';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { deviceCount, t } from '../i18n';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { space, useTheme } from '../theme';

export function SavedScreen({
  onDevicePress,
  onBrowsePress,
}: {
  onDevicePress: (publicId: string) => void;
  onBrowsePress: () => void;
}) {
  const { locale } = useLocale();
  const { store, saved, recents, addRecent, toggleSaved } = useCatalogue();
  const { color } = useTheme();
  const [savedDevices, setSavedDevices] = useState<DeviceSummary[]>([]);
  const [recentDevices, setRecentDevices] = useState<DeviceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (!store) return;
    setLoading(true);
    setError(false);
    try {
      const ids = [...new Set([...saved, ...recents])];
      const devices = ids.length > 0 ? await store.getDevices(ids) : [];
      const byId = new Map(devices.map(device => [device.publicId, device]));
      const resolve = (id: string) => byId.get(id);
      setSavedDevices(
        saved
          .map(resolve)
          .filter((device): device is DeviceSummary => Boolean(device)),
      );
      setRecentDevices(
        recents
          .map(resolve)
          .filter((device): device is DeviceSummary => Boolean(device)),
      );
    } catch {
      setError(true);
      setSavedDevices([]);
      setRecentDevices([]);
    } finally {
      setLoading(false);
    }
  }, [store, saved, recents]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRemove = (publicId: string) => {
    setSavedDevices(previous => previous.filter(device => device.publicId !== publicId));
    void toggleSaved(publicId);
  };

  const firstLoad = loading && savedDevices.length === 0 && recentDevices.length === 0;

  return (
    <Page locale={locale} title={t(locale, 'savedTitle')} subtitle={t(locale, 'savedIntro')}>
      {firstLoad ? (
        <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
          <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'loading')}</AppText>
        </View>
      ) : error ? (
        <EmptyState
          locale={locale}
          title={t(locale, 'devicesLoadFailed')}
          body={t(locale, 'savedOnDevice')}
          actionLabel={t(locale, 'retry')}
          onAction={load}
        />
      ) : savedDevices.length === 0 ? (
        <EmptyState
          locale={locale}
          title={t(locale, 'savedEmptyTitle')}
          body={t(locale, 'savedEmptyBody')}
          actionLabel={t(locale, 'savedBrowse')}
          onAction={onBrowsePress}
        />
      ) : (
        <>
          <Section locale={locale} title={deviceCount(locale, savedDevices.length)} first={true}>
            {savedDevices.map(device => (
              <DeviceRow
                key={device.publicId}
                locale={locale}
                device={device}
                onPress={() => {
                  onDevicePress(device.publicId);
                  addRecent(device.publicId);
                }}
                onRemove={() => handleRemove(device.publicId)}
                removeLabel={t(locale, 'removeDevice')}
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

      {!error && recentDevices.length > 0 && (
        <Section locale={locale} title={t(locale, 'recentsTitle')} first={savedDevices.length === 0}>
          {recentDevices.map(device => (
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

      {!error && recentDevices.length === 0 && savedDevices.length > 0 && (
        <AppText locale={locale} size={13} tone="tertiary" style={{ marginTop: space.md }}>
          {t(locale, 'recentsEmpty')}
        </AppText>
      )}
    </Page>
  );
}
