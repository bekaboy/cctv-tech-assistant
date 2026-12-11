import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppTabBar, type TabKey } from './components/TabBar';
import type { Locale } from './i18n';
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
import { useTheme } from './theme';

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
  useCatalogue();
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

  const activeTab = tabRoutes.find(t => routeStack.some(r => r.name === t)) ?? 'find';

  const content = (() => {
    switch (route.name) {
      case 'find':
        return <FindScreen onDevicePress={id => push({ name: 'device', publicId: id })} onScanPress={() => push({ name: 'scan' })} />;
      case 'library':
        return <LibraryScreen onDevicePress={id => push({ name: 'device', publicId: id })} onWiringPress={kind => push({ name: 'wiring', kind })} onGuidesPress={() => push({ name: 'guide', slug: '' })} />;
      case 'saved':
        return <SavedScreen onDevicePress={id => push({ name: 'device', publicId: id })} />;
      case 'tools':
        return <ToolsScreen onWiringPress={kind => push({ name: 'wiring', kind })} onGuidesPress={() => push({ name: 'guide', slug: '' })} />;
      case 'more':
        return <MoreScreen locale={locale} onLocaleChange={onLocaleChange} onSourcesPress={() => push({ name: 'sources' })} onWiringPress={kind => push({ name: 'wiring', kind })} onGuidesPress={() => push({ name: 'guide', slug: '' })} />;
      case 'device':
        return <DeviceDetailScreen publicId={route.publicId} onBack={pop} onWiringPress={kind => push({ name: 'wiring', kind })} onGuidePress={slug => push({ name: 'guide', slug })} />;
      case 'guide':
        return <GuideScreen slug={route.slug} onBack={pop} />;
      case 'wiring':
        return <WiringScreen kind={route.kind} onBack={pop} />;
      case 'sources':
        return <SourcesScreen onBack={pop} />;
      case 'scan':
        return <ScanScreen onBack={pop} onDevicePress={id => push({ name: 'device', publicId: id })} />;
    }
  })();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: useTheme().color.bg }}>
      <View style={{ flex: 1 }}>{content}</View>
      <AppTabBar locale={locale} active={activeTab} onChange={goTab} />
    </SafeAreaView>
  );
}
