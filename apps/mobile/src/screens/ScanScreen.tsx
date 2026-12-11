import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Keyboard, Linking, Platform, View } from 'react-native';
import { Camera, CameraType, FlashMode } from 'expo-camera';
import { t, type Locale } from '../i18n';
import { extractModelCandidates } from '../catalogue/search';
import { space, useTheme } from '../theme';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { AppText } from '../components/AppText';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { ActionButton } from '../components/ActionButton';
import { EmptyState } from '../components/EmptyState';
import { DeviceRow } from '../components/DeviceRow';
import { SearchField } from '../components/SearchField';
import { Icon } from '../components/Icon';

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
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanning, setScanning] = useState(false);
  const [torch, setTorch] = useState(false);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<string[]>([]);
  const [results, setResults] = useState<import('../catalogue/types').SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [manualQuery, setManualQuery] = useState('');
  const cameraRef = useRef<Camera | null>(null);

  useEffect(() => {
    if (permission) {
      setHasPermission(permission.granted);
      if (permission.granted) setScanning(true);
    }
  }, [permission]);

  const handleBarcode = useCallback(async (result: { type: string; data: string }) => {
    if (!scanning) return;
    setScanning(false);
    setScannedData(result.data);
    const extracted = extractModelCandidates(result.data);
    setCandidates(extracted);
    if (store && extracted.length > 0) {
      setSearching(true);
      try {
        const allResults: import('../catalogue/types').SearchResult[] = [];
        for (const candidate of extracted.slice(0, 3)) {
          const found = await store.search(candidate, { limit: 10 });
          allResults.push(...found);
        }
        const unique = new Map(allResults.map(r => [r.publicId, r])).values();
        setResults([...unique].slice(0, 20));
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }
  }, [store, scanning]);

  const handleManualSearch = useCallback(async () => {
    if (!manualQuery.trim() || !store) return;
    Keyboard.dismiss();
    setSearching(true);
    try {
      const found = await store.search(manualQuery.trim(), { limit: 30 });
      setResults(found);
      setScannedData(manualQuery);
      setCandidates(extractModelCandidates(manualQuery));
    } finally {
      setSearching(false);
    }
  }, [store, manualQuery]);

  const handleScanAgain = () => {
    setScannedData(null);
    setCandidates([]);
    setResults([]);
    setScanning(true);
  };

  const handleResultPress = (publicId: string) => {
    onDevicePress(publicId);
    addRecent(publicId);
  };

  if (!hasPermission) {
    return (
      <Page locale={locale} title={t(locale, 'scanTitle')} subtitle={t(locale, 'scanIntro')} onBack={onBack}>
        <View style={{ paddingTop: space.lg, alignItems: 'center' }}>
          <AppText locale={locale} size={14} tone="secondary" style={{ marginBottom: space.md, maxWidth: 560, textAlign: 'center' }}>
            {t(locale, 'scanPermissionBody')}
          </AppText>
          <ActionButton locale={locale} label={t(locale, 'scanAllow')} onPress={requestPermission} />
        </View>
      </Page>
    );
  }

  if (Platform.OS === 'web' && !Camera.isAvailableAsync) {
    return (
      <Page locale={locale} title={t(locale, 'scanTitle')} subtitle={t(locale, 'scanIntro')} onBack={onBack}>
        <View style={{ paddingTop: space.lg, alignItems: 'center' }}>
          <AppText locale={locale} size={14} tone="secondary" style={{ marginBottom: space.md, maxWidth: 560, textAlign: 'center' }}>
            {t(locale, 'scanUnavailableBody')}
          </AppText>
          <AppText locale={locale} size={12} tone="tertiary" style={{ marginBottom: space.md, textAlign: 'center' }}>
            {t(locale, 'scanWebNote')}
          </AppText>
          <SearchField
            locale={locale}
            value={manualQuery}
            onChangeText={setManualQuery}
            placeholder={t(locale, 'scanManualPlaceholder')}
            label={t(locale, 'scanManualLabel')}
            onSubmit={handleManualSearch}
            autoFocus
          />
          <ActionButton locale={locale} label={t(locale, 'scanAction')} onPress={handleManualSearch} />
        </View>
      </Page>
    );
  }

  return (
    <Page locale={locale} title={t(locale, 'scanTitle')} subtitle={t(locale, 'scanIntro')} onBack={onBack} scroll={false}>
      {!scannedData ? (
        <View style={{ flex: 1, position: 'relative' }}>
          <Camera
            ref={cameraRef}
            style={{ flex: 1, backgroundColor: color.text1 }}
            type={CameraType.back}
            flashMode={torch ? FlashMode.torch : FlashMode.off}
            barCodeScannerSettings={{
              barCodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e', 'pdf417'],
            }}
            onBarCodeScanned={handleBarcode}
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
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <ActionButton
              locale={locale}
              label={torch ? t(locale, 'scanTorchOff') : t(locale, 'scanTorchOn')}
              variant="secondary"
              onPress={() => setTorch(t => !t)}
              icon="torch"
            />
            <AppText locale={locale} size={13} weight="medium" tone={scanning ? 'brand' : 'tertiary'}>
              {scanning ? t(locale, 'scanLooking') : t(locale, 'scanPermissionDenied')}
            </AppText>
          </View>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <SearchField
            locale={locale}
            value={manualQuery}
            onChangeText={setManualQuery}
            placeholder={t(locale, 'scanManualPlaceholder')}
            label={t(locale, 'scanManualLabel')}
            onSubmit={handleManualSearch}
          />
          <ActionButton locale={locale} label={t(locale, 'scanAction')} onPress={handleManualSearch} style={{ marginTop: space.xs }} />

          <View style={{ marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: color.borderSubtle }}>
            <AppText locale={locale} size={13} tone="secondary">
              {t(locale, 'scanCodeLabel')}: {scannedData}
            </AppText>
            {candidates.length > 0 && (
              <View style={{ marginTop: space.xs }}>
                <AppText locale={locale} size={12} tone="tertiary">{t(locale, 'searchExamples')}: {candidates.join(', ')}</AppText>
              </View>
            )}
            <AppText locale={locale} size={11} tone="tertiary" style={{ marginTop: space.xs }}>
              {t(locale, 'scanPrivacy')}
            </AppText>
          </View>

          {searching ? (
            <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
              <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'loading')}</AppText>
            </View>
          ) : results.length === 0 ? (
            <EmptyState
              locale={locale}
              title={t(locale, 'scanNoCandidatesTitle')}
              body={t(locale, 'scanNoCandidatesBody')}
              actionLabel={t(locale, 'scanAgain')}
              onAction={handleScanAgain}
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
          )}
        </View>
      )}
    </Page>
  );
}
