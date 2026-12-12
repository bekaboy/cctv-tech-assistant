import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import {
  NotoSansEthiopic_400Regular,
  NotoSansEthiopic_500Medium,
  NotoSansEthiopic_600SemiBold,
} from '@expo-google-fonts/noto-sans-ethiopic';
import { useFonts } from 'expo-font';
import { getLocales } from 'expo-localization';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppShell } from './AppShell';
import type { Locale } from './i18n';
import { CatalogueProvider } from './state/CatalogueProvider';
import { LocaleProvider, useLocale } from './state/LocaleProvider';
import { useTheme } from './theme';

function webParam(name: string): string | null {
  if (Platform.OS !== 'web') return null;
  const location = (globalThis as { location?: { search?: string } }).location;
  if (!location?.search) return null;
  return new URLSearchParams(location.search).get(name);
}

function initialLocale(): Locale {
  const requested = webParam('lang');
  if (requested === 'am' || requested === 'en') return requested;
  const languageCode = getLocales()[0]?.languageCode;
  return languageCode === 'am' ? 'am' : 'en';
}

function AppContent() {
  const { locale, setLocale } = useLocale();

  return (
    <CatalogueProvider>
      <AppShell locale={locale} onLocaleChange={setLocale} />
    </CatalogueProvider>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    NotoSansEthiopic_400Regular,
    NotoSansEthiopic_500Medium,
    NotoSansEthiopic_600SemiBold,
  });
  const theme = useTheme();

  const ready = fontsLoaded || Boolean(fontError);
  const requestedLocale = webParam('lang');

  return (
    <SafeAreaProvider>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      {ready ? (
        <LocaleProvider
          initialLocale={initialLocale()}
          restoreStored={requestedLocale !== 'am' && requestedLocale !== 'en'}
        >
          <AppContent />
        </LocaleProvider>
      ) : (
        <View
          style={{
            flex: 1,
            backgroundColor: theme.color.bg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ActivityIndicator color={theme.color.brand} />
        </View>
      )}
    </SafeAreaProvider>
  );
}
