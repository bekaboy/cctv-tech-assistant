import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from './components/AppText';
import { EmptyState } from './components/EmptyState';
import { Page } from './components/Page';
import { AppTabBar, type TabKey } from './components/TabBar';
import { t, type Locale } from './i18n';
import { DeviceDetailScreen } from './screens/DeviceDetailScreen';
import { FindScreen } from './screens/FindScreen';
import { GuideScreen } from './screens/GuideScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { MoreScreen } from './screens/MoreScreen';
import { SavedScreen } from './screens/SavedScreen';
import { ScanScreen } from './screens/ScanScreen';
import { SourcesScreen } from './screens/SourcesScreen';
import { ToolsScreen } from './screens/ToolsScreen';
import { WiringScreen } from './screens/WiringScreen';
import { useCatalogue } from './state/CatalogueProvider';
import { space, useTheme } from './theme';

type Route =
  | { name: 'find' }
  | { name: 'library' }
  | { name: 'saved' }
  | { name: 'tools' }
  | { name: 'more' }
  | { name: 'device'; publicId: string }
  | { name: 'guide'; slug: string }
  | { name: 'wiring'; kind: 'poe' | 'analog' | 'network' }
  | { name: 'sources' }
  | { name: 'scan' };

type TabRoute = Extract<Route, { name: TabKey }>;

const tabRoutes: TabKey[] = ['find', 'library', 'saved', 'tools', 'more'];

export function AppShell({
  locale,
  onLocaleChange,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  const { state, error, reload } = useCatalogue();
  const { color } = useTheme();
  const [route, setRoute] = useState<Route>({ name: 'find' });
  const [routeStack, setRouteStack] = useState<Route[]>([{ name: 'find' }]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (routeStack.length > 1) {
        const next = routeStack.slice(0, -1);
        setRouteStack(next);
        setRoute(next[next.length - 1]);
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [routeStack]);

  const push = (next: Route) => {
    setRouteStack(prev => [...prev, next]);
    setRoute(next);
  };
  const pop = () => {
    if (routeStack.length > 1) {
      const next = routeStack.slice(0, -1);
      setRouteStack(next);
      setRoute(next[next.length - 1]);
    }
  };
  const goTab = (tab: TabKey) => {
    const next: TabRoute = { name: tab };
    setRouteStack([next]);
    setRoute(next);
  };

  const activeTab = tabRoutes.find(tab => routeStack.some(item => item.name === tab)) ?? 'find';

  if (state === 'loading') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
        <Page locale={locale} title={t(locale, 'appName')}>
          <View style={{ paddingVertical: space['2xl'], alignItems: 'center' }}>
            <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'loading')}</AppText>
          </View>
        </Page>
      </SafeAreaView>
    );
  }

  if (state === 'error') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
        <Page locale={locale} title={t(locale, 'appName')}>
          <EmptyState
            locale={locale}
            title={t(locale, 'loadFailed')}
            body={error ?? t(locale, 'loadFailed')}
            actionLabel={t(locale, 'retry')}
            onAction={() => void reload()}
          />
        </Page>
      </SafeAreaView>
    );
  }

  const content = (() => {
    switch (route.name) {
      case 'find':
        return (
          <FindScreen
            onDevicePress={id => push({ name: 'device', publicId: id })}
            onScanPress={() => push({ name: 'scan' })}
            onSavedPress={() => goTab('saved')}
          />
        );
      case 'library':
        return <LibraryScreen onDevicePress={id => push({ name: 'device', publicId: id })} />;
      case 'saved':
        return (
          <SavedScreen
            onDevicePress={id => push({ name: 'device', publicId: id })}
            onBrowsePress={() => goTab('library')}
          />
        );
      case 'tools':
        return (
          <ToolsScreen
            onWiringPress={kind => push({ name: 'wiring', kind })}
            onGuidesPress={() => push({ name: 'guide', slug: '' })}
          />
        );
      case 'more':
        return (
          <MoreScreen
            locale={locale}
            onLocaleChange={onLocaleChange}
            onSourcesPress={() => push({ name: 'sources' })}
            onWiringPress={kind => push({ name: 'wiring', kind })}
            onGuidesPress={() => push({ name: 'guide', slug: '' })}
          />
        );
      case 'device':
        return (
          <DeviceDetailScreen
            publicId={route.publicId}
            onBack={pop}
            onWiringPress={kind => push({ name: 'wiring', kind })}
            onGuidePress={slug => push({ name: 'guide', slug })}
          />
        );
      case 'guide':
        return (
          <GuideScreen
            slug={route.slug}
            onBack={pop}
            onOpenGuide={slug => push({ name: 'guide', slug })}
          />
        );
      case 'wiring':
        return (
          <WiringScreen
            kind={route.kind}
            onBack={pop}
            onGuidePress={() =>
              push({
                name: 'guide',
                slug:
                  route.kind === 'poe'
                    ? 'poe-power'
                    : route.kind === 'analog'
                      ? 'cabling'
                      : 'network-addressing',
              })
            }
          />
        );
      case 'sources':
        return <SourcesScreen onBack={pop} />;
      case 'scan':
        return <ScanScreen onBack={pop} onDevicePress={id => push({ name: 'device', publicId: id })} />;
    }
  })();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <View style={{ flex: 1 }}>{content}</View>
      <AppTabBar locale={locale} active={activeTab} onChange={goTab} />
    </SafeAreaView>
  );
}
