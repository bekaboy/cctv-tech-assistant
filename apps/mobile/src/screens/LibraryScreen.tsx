import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import type {
  BrandCount,
  CategoryCount,
  DeviceKind,
  DeviceSummary,
} from '../catalogue/types';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { DeviceRow } from '../components/DeviceRow';
import { EmptyState } from '../components/EmptyState';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { t, type Locale, categoryLabel, kindPlural } from '../i18n';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { space, useTheme } from '../theme';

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
}: {
  onDevicePress: (publicId: string) => void;
}) {
  const { locale } = useLocale();
  const { store, meta, addRecent } = useCatalogue();
  const [kinds] = useState<DeviceKind[]>(['camera', 'recorder', 'network']);
  const [selectedKind, setSelectedKind] = useState<DeviceKind>('camera');
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [allBrands, setAllBrands] = useState<BrandCount[]>([]);
  const [brandsExpanded, setBrandsExpanded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [devices, setDevices] = useState<DeviceSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const offsetRef = useRef(0);
  const requestRef = useRef(0);
  const limit = 40;

  useEffect(() => {
    if (!store) return;
    let active = true;
    store
      .categories(selectedKind)
      .then(list => {
        if (active) setCategories(list);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    store
      .brands(selectedKind, selectedCategory ?? undefined, Number.MAX_SAFE_INTEGER)
      .then(list => {
        if (active) setAllBrands(list);
      })
      .catch(() => {
        if (active) setAllBrands([]);
      });
    return () => {
      active = false;
    };
  }, [store, selectedKind, selectedCategory]);

  const load = useCallback(
    async (reset: boolean) => {
      if (!store) return;
      const request = ++requestRef.current;
      const nextOffset = reset ? 0 : offsetRef.current;
      if (reset) {
        setLoading(true);
        setError(false);
      } else {
        setLoadingMore(true);
      }
      try {
        const result = await store.browse({
          kind: selectedKind,
          category: selectedCategory ?? undefined,
          brand: selectedBrand ?? undefined,
          limit,
          offset: nextOffset,
        });
        if (request !== requestRef.current) return;
        offsetRef.current = nextOffset + result.items.length;
        setDevices(previous => (reset ? result.items : [...previous, ...result.items]));
        setTotal(result.total);
        setError(false);
      } catch {
        if (request === requestRef.current) {
          if (reset) {
            setDevices([]);
            setTotal(0);
            offsetRef.current = 0;
          }
          setError(true);
        }
      } finally {
        if (request === requestRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [store, selectedKind, selectedCategory, selectedBrand],
  );

  useEffect(() => {
    void load(true);
  }, [load]);

  const handleLoadMore = () => {
    if (!loading && !loadingMore && devices.length < total) void load(false);
  };

  const selectKind = (kind: DeviceKind) => {
    setSelectedKind(kind);
    setSelectedCategory(null);
    setSelectedBrand(null);
    setBrandsExpanded(false);
  };

  const selectCategory = (category: string | null) => {
    setSelectedCategory(category);
    setSelectedBrand(null);
    setBrandsExpanded(false);
  };

  const visibleBrands = brandsExpanded ? allBrands : allBrands.slice(0, 12);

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

      <Section locale={locale} title={t(locale, 'browseByType')} first={true}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
          {kinds.map(kind => (
            <FilterChip
              key={kind}
              locale={locale}
              label={kindPlural(locale, kind)}
              selected={selectedKind === kind}
              onPress={() => selectKind(kind)}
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
              onPress={() => selectCategory(null)}
            />
            {categories.map(cat => (
              <FilterChip
                key={cat.category}
                locale={locale}
                label={categoryLabel(locale, cat.category)}
                selected={selectedCategory === cat.category}
                count={cat.count}
                onPress={() => selectCategory(cat.category)}
              />
            ))}
          </View>
        </Section>
      )}

      {allBrands.length > 0 && (
        <Section locale={locale} title={t(locale, 'topBrands')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
            <FilterChip
              locale={locale}
              label={t(locale, 'allDevices')}
              selected={!selectedBrand}
              onPress={() => setSelectedBrand(null)}
            />
            {visibleBrands.map(brand => (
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
          {allBrands.length > 12 && (
            <View style={{ alignSelf: 'flex-start', marginTop: space.xs }}>
              <ActionButton
                locale={locale}
                label={brandsExpanded ? t(locale, 'showLess') : t(locale, 'showMore')}
                variant="quiet"
                onPress={() => setBrandsExpanded(expanded => !expanded)}
              />
            </View>
          )}
        </Section>
      )}

      <Section locale={locale} title={`${total.toLocaleString()} ${t(locale, 'results')}`}>
        {loading ? (
          <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
            <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'browseLoading')}</AppText>
          </View>
        ) : error ? (
          <EmptyState
            locale={locale}
            title={t(locale, 'devicesLoadFailed')}
            body={t(locale, 'browseEmptyBody')}
            actionLabel={t(locale, 'retry')}
            onAction={() => void load(true)}
          />
        ) : devices.length === 0 ? (
          <EmptyState locale={locale} title={t(locale, 'browseEmpty')} body={t(locale, 'browseEmptyBody')} />
        ) : (
          <>
            <AppText locale={locale} size={12} tone="tertiary" tabular style={{ marginBottom: space.xs }}>
              {`${t(locale, 'browseShowing')} ${devices.length.toLocaleString()} / ${total.toLocaleString()}`}
            </AppText>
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
            {devices.length < total && (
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
