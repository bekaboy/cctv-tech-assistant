import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { t, type Locale, categoryLabel, kindLabel } from '../i18n';
import { space, useTheme } from '../theme';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { AppText } from '../components/AppText';
import { DeviceRow } from '../components/DeviceRow';
import { EmptyState } from '../components/EmptyState';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { ActionButton } from '../components/ActionButton';

function FilterChip({
  locale,
  label,
  selected,
  onPress,
  count,
}: {
  locale: Locale;
  label: string;
  selected: boolean;
  onPress: () => void;
  count?: number;
}) {
  const { color } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }: { pressed: boolean }) => ({
        paddingHorizontal: space.sm,
        paddingVertical: space.xs,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xxs }}>
        <AppText
          locale={locale}
          size={13}
          weight={selected ? 'medium' : 'regular'}
          tone={selected ? 'primary' : 'tertiary'}
        >
          {label}
        </AppText>
        {count !== undefined && (
          <AppText locale={locale} size={11} tone="tertiary" tabular>
            {count}
          </AppText>
        )}
        {selected && (
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color.brand }} />
        )}
      </View>
    </Pressable>
  );
}

function StatItem({
  locale,
  value,
  label,
}: {
  locale: Locale;
  value: string | number;
  label: string;
}) {
  const { color } = useTheme();
  return (
    <View style={{ flex: 1, minWidth: 100, alignItems: 'center', paddingVertical: space.sm }}>
      <AppText locale={locale} size={28} weight="semibold" tone="primary" tabular>
        {value}
      </AppText>
      <AppText locale={locale} size={11} tone="tertiary" style={{ marginTop: 2 }}>
        {label}
      </AppText>
      <View style={{ width: 24, height: 1, backgroundColor: color.borderSubtle, marginTop: space.xs }} />
    </View>
  );
}

export function LibraryScreen({
  onDevicePress,
  onWiringPress,
  onGuidesPress,
}: {
  onDevicePress: (publicId: string) => void;
  onWiringPress: (kind: 'poe' | 'analog' | 'network') => void;
  onGuidesPress: () => void;
}) {
  const { locale } = useLocale();
  const { store, meta, addRecent } = useCatalogue();
  const { color } = useTheme();
  const [kinds, setKinds] = useState<import('../catalogue/types').DeviceKind[]>(['camera', 'recorder', 'network']);
  const [selectedKind, setSelectedKind] = useState<import('../catalogue/types').DeviceKind>('camera');
  const [categories, setCategories] = useState<{ category: string; count: number }[]>([]);
  const [brands, setBrands] = useState<{ brand: string; brandNorm: string; count: number }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [devices, setDevices] = useState<import('../catalogue/types').DeviceSummary[]>([]);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const limit = 40;

  useEffect(() => {
    if (!store) return;
    store.categories(selectedKind).then(setCategories);
    store.brands(selectedKind, undefined, 12).then(setBrands);
  }, [store, selectedKind]);

  const load = useCallback(
    async (reset = false) => {
      if (!store) return;
      const nextOffset = reset ? 0 : offset;
      if (reset) setLoading(true);
      else setLoadingMore(true);
      try {
        const result = await store.browse({
          kind: selectedKind,
          category: selectedCategory ?? undefined,
          brand: selectedBrand ?? undefined,
          limit,
          offset: nextOffset,
        });
        setDevices(prev => (reset ? result.items : [...prev, ...result.items]));
        setTotal(result.total);
        setOffset(nextOffset + result.items.length);
      } catch {
        if (reset) setDevices([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [store, selectedKind, selectedCategory, selectedBrand, offset],
  );

  useEffect(() => {
    load(true);
  }, [load]);

  const handleLoadMore = () => {
    if (!loadingMore && offset < total) load(false);
  };

  return (
    <Page locale={locale} title={t(locale, 'libraryTitle')} subtitle={t(locale, 'libraryIntro')}>
      {meta && (
        <View style={{ marginBottom: space.md }}>
          <AppText locale={locale} size={14} tone="secondary">
            {t(locale, 'catalogueCoverage')}
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, marginTop: space.sm }}>
            <StatItem locale={locale} value={meta.counts.camera.toLocaleString()} label={t(locale, 'cameras')} />
            <StatItem locale={locale} value={meta.counts.recorder.toLocaleString()} label={t(locale, 'recorders')} />
            <StatItem locale={locale} value={meta.counts.network.toLocaleString()} label={t(locale, 'networkDevices')} />
            <StatItem locale={locale} value={meta.brandCount.toLocaleString()} label={t(locale, 'brands')} />
          </View>
          <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs, maxWidth: 620 }}>
            {t(locale, 'librarySourceNote')}
          </AppText>
        </View>
      )}

      <Section locale={locale} title={t(locale, 'browseByCategory')} first={true}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
          {kinds.map(kind => (
            <FilterChip
              key={kind}
              locale={locale}
              label={kindPlural(locale, kind)}
              selected={selectedKind === kind}
              onPress={() => {
                setSelectedKind(kind);
                setSelectedCategory(null);
                setSelectedBrand(null);
              }}
            />
          ))}
        </View>
      </Section>

      {categories.length > 0 && (
        <Section locale={locale} title={t(locale, 'browseByCategory')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
            <FilterChip
              locale={locale}
              label={t(locale, 'allDevices')}
              selected={!selectedCategory}
              onPress={() => setSelectedCategory(null)}
            />
            {categories.map(cat => (
              <FilterChip
                key={cat.category}
                locale={locale}
                label={categoryLabel(locale, cat.category)}
                selected={selectedCategory === cat.category}
                count={cat.count}
                onPress={() => setSelectedCategory(cat.category)}
              />
            ))}
          </View>
        </Section>
      )}

      {brands.length > 0 && (
        <Section locale={locale} title={t(locale, 'topBrands')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
            <FilterChip
              locale={locale}
              label={t(locale, 'allDevices')}
              selected={!selectedBrand}
              onPress={() => setSelectedBrand(null)}
            />
            {brands.map(brand => (
              <FilterChip
                key={brand.brandNorm}
                locale={locale}
                label={brand.brand}
                selected={selectedBrand === brand.brandNorm}
                count={brand.count}
                onPress={() => setSelectedBrand(brand.brandNorm)}
              />
            ))}
          </View>
        </Section>
      )}

      <Section locale={locale} title={`${devices.length} ${t(locale, 'results')}`}>
        {loading ? (
          <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
            <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'browseLoading')}</AppText>
          </View>
        ) : devices.length === 0 ? (
          <EmptyState locale={locale} title={t(locale, 'browseEmpty')} body={t(locale, 'browseEmptyBody')} />
        ) : (
          <>
            {devices.map(device => (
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
            {offset < total && (
              <ActionButton
                locale={locale}
                label={t(locale, 'browseLoadMore')}
                variant="secondary"
                onPress={handleLoadMore}
                disabled={loadingMore}
              />
            )}
          </>
        )}
      </Section>
    </Page>
  );
}

function kindPlural(locale: Locale, kind: 'camera' | 'recorder' | 'network') {
  return t(locale, kind === 'camera' ? 'cameras' : kind === 'recorder' ? 'recorders' : 'networkDevices');
}