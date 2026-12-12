import { Camera, CameraType, FlashMode } from 'expo-camera';
import { useCallback, useEffect, useState } from 'react';
import { Keyboard, Platform, View } from 'react-native';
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
import { space, useTheme } from '../theme';

export function ScanScreen({
  onBack,
  onDevicePress,
}: {
  onBack: () => void;
  onDevicePress: (publicId: string) => void;
}) {
  const { locale } = useLocale();
  const { store, addRecent } = useCatalogue();
  const { color } = useTheme();
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [available, setAvailable] = useState<boolean | null>(null);
  const [cameraError, setCameraError] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [torch, setTorch] = useState(false);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<string[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [manualQuery, setManualQuery] = useState('');

  useEffect(() => {
    let active = true;
    Camera.isAvailableAsync()
      .then(value => {
        if (active) setAvailable(value);
      })
      .catch(() => {
        if (active) setAvailable(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (permission?.granted) setScanning(true);
  }, [permission]);

  const runSearch = useCallback(
    async (raw: string, fromCamera = false) => {
      if (!store) return;
      const text = raw.trim();
      if (!text) return;
      setSearching(true);
      setSearchError(false);
      setSearched(true);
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
        if (fromCamera) setScannedData(text);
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

  const handleBarcode = useCallback(
    (result: { type: string; data: string }) => {
      if (!scanning) return;
      setScanning(false);
      setManualMode(true);
      setScannedData(result.data);
      void runSearch(result.data, true);
    },
    [runSearch, scanning],
  );

  const handleManualSearch = () => {
    if (!manualQuery.trim()) return;
    Keyboard.dismiss();
    void runSearch(manualQuery);
  };

  const handleScanAgain = () => {
    setScannedData(null);
    setCandidates([]);
    setResults([]);
    setSearchError(false);
    setSearched(false);
    setManualMode(false);
    setCameraError(false);
    setScanning(permission?.granted === true);
  };

  const handleResultPress = (publicId: string) => {
    onDevicePress(publicId);
    addRecent(publicId);
  };

  if (available === null || permission === null) {
    return (
      <Page locale={locale} title={t(locale, 'scanTitle')} subtitle={t(locale, 'scanIntro')} onBack={onBack}>
        <View style={{ paddingVertical: space.xl, alignItems: 'center' }}>
          <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'loading')}</AppText>
        </View>
      </Page>
    );
  }

  const showCamera = available && permission.granted && !cameraError && !manualMode;

  if (!showCamera) {
    const fallbackBody =
      !available || cameraError
        ? t(locale, 'scanUnavailableBody')
        : !permission.granted
          ? t(locale, 'scanPermissionDenied')
          : null;
    const canScan = available && permission.granted;

    return (
      <Page locale={locale} title={t(locale, 'scanTitle')} subtitle={t(locale, 'scanIntro')} onBack={onBack}>
        <View style={{ paddingTop: space.md }}>
          {fallbackBody ? (
            <AppText locale={locale} size={14} tone="secondary" style={{ maxWidth: 560 }}>
              {fallbackBody}
            </AppText>
          ) : null}
          <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: fallbackBody ? space.xs : 0, maxWidth: 560 }}>
            {t(locale, 'scanPrivacy')}
          </AppText>

          {!permission.granted && available && permission.canAskAgain !== false && (
            <View style={{ alignSelf: 'flex-start', marginTop: space.md }}>
              <ActionButton locale={locale} label={t(locale, 'scanAllow')} onPress={requestPermission} />
            </View>
          )}

          <View style={{ marginTop: space.md }}>
            <SearchField
              locale={locale}
              value={manualQuery}
              onChangeText={setManualQuery}
              placeholder={t(locale, 'scanManualPlaceholder')}
              label={t(locale, 'scanManualLabel')}
              onSubmit={handleManualSearch}
            />
            <View style={{ alignSelf: 'flex-start', marginTop: space.xs }}>
              <ActionButton
                locale={locale}
                label={t(locale, 'scanAction')}
                onPress={handleManualSearch}
                disabled={!manualQuery.trim()}
              />
            </View>
          </View>

          {scannedData && (
            <View style={{ marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: color.borderSubtle }}>
              <AppText locale={locale} size={13} tone="secondary" latinOnly>
                {`${t(locale, 'scanCodeLabel')}: ${scannedData}`}
              </AppText>
              {candidates.length > 0 && (
                <AppText locale={locale} size={12} tone="tertiary" latinOnly style={{ marginTop: space.xs }}>
                  {`${t(locale, 'searchExamples')}: ${candidates.join(', ')}`}
                </AppText>
              )}
            </View>
          )}

          {searchError && (
            <View style={{ marginTop: space.md }}>
              <AppText locale={locale} size={13} tone="danger" accessibilityLiveRegion="polite">
                {t(locale, 'searchFailed')}
              </AppText>
              <View style={{ alignSelf: 'flex-start', marginTop: space.xs }}>
                <ActionButton
                  locale={locale}
                  label={t(locale, 'retry')}
                  variant="quiet"
                  onPress={() => void runSearch(scannedData ?? manualQuery, Boolean(scannedData))}
                />
              </View>
            </View>
          )}

          {!searchError && searching && (
            <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
              <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'loading')}</AppText>
            </View>
          )}

          {!searchError && !searching && searched && (
            results.length === 0 ? (
              <EmptyState
                locale={locale}
                title={t(locale, 'scanNoCandidatesTitle')}
                body={t(locale, 'scanNoCandidatesBody')}
                actionLabel={canScan ? t(locale, 'scanAgain') : undefined}
                onAction={canScan ? handleScanAgain : undefined}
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
          )}
        </View>
      </Page>
    );
  }

  return (
    <Page locale={locale} title={t(locale, 'scanTitle')} subtitle={t(locale, 'scanIntro')} onBack={onBack} scroll={false}>
      <View style={{ flex: 1, position: 'relative' }}>
        <Camera
          style={{ flex: 1, backgroundColor: color.text1 }}
          type={CameraType.back}
          flashMode={Platform.OS === 'web' ? undefined : torch ? FlashMode.torch : FlashMode.off}
          barCodeScannerSettings={{
            barCodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e', 'pdf417'],
          }}
          onBarCodeScanned={handleBarcode}
          onMountError={() => setCameraError(true)}
        />
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <View style={{ width: 220, height: 220, borderWidth: 2, borderColor: color.brand, borderRadius: 8, borderStyle: 'dashed' }}>
            <View style={{ position: 'absolute', top: -10, left: 0, right: 0, alignItems: 'center' }}>
              <AppText locale={locale} size={11} tone="brand" style={{ backgroundColor: color.bg, paddingHorizontal: space.xs }}>
                {t(locale, 'scanFrameHint')}
              </AppText>
            </View>
          </View>
          <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.md, textAlign: 'center' }}>
            {t(locale, 'scanFormats')}
          </AppText>
        </View>
        <View
          style={{
            position: 'absolute',
            bottom: space.lg,
            left: space.md,
            right: space.md,
          }}
        >
          <AppText locale={locale} size={13} weight="medium" tone="brand" style={{ textAlign: 'center' }}>
            {t(locale, 'scanLooking')}
          </AppText>
          <View style={{ flexDirection: 'row', gap: space.xs, marginTop: space.xs }}>
            {Platform.OS !== 'web' && (
              <ActionButton
                locale={locale}
                label={torch ? t(locale, 'scanTorchOff') : t(locale, 'scanTorchOn')}
                variant="secondary"
                onPress={() => setTorch(value => !value)}
                icon="torch"
                style={{ flex: 1 }}
              />
            )}
            <ActionButton
              locale={locale}
              label={t(locale, 'scanEnterManually')}
              variant="secondary"
              onPress={() => {
                setManualMode(true);
                setScanning(false);
              }}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Page>
  );
}
