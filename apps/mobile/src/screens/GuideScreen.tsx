import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { t, type Locale, guideCategoryLabel } from '../i18n';
import { space, useTheme } from '../theme';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { AppText } from '../components/AppText';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { EmptyState } from '../components/EmptyState';

export function GuideScreen({
  slug,
  onBack,
}: {
  slug: string;
  onBack: () => void;
}) {
  const { locale } = useLocale();
  const { store } = useCatalogue();
  const { color } = useTheme();
  const [guide, setGuide] = useState<import('../catalogue/types').Guide | null>(null);
  const [loading, setLoading] = useState(true);
  const [guideList, setGuideList] = useState<import('../catalogue/types').GuideSummary[]>([]);

  const load = useCallback(async () => {
    if (!store) return;
    setLoading(true);
    try {
      if (slug) {
        const found = await store.guide(slug);
        setGuide(found);
      } else {
        const list = await store.guides();
        setGuideList(list);
      }
    } finally {
      setLoading(false);
    }
  }, [store, slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <Page locale={locale} title={t(locale, 'guidesTitle')} onBack={onBack}>
        <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
          <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'loading')}</AppText>
        </View>
      </Page>
    );
  }

  if (!slug && guideList.length > 0) {
    return (
      <Page locale={locale} title={t(locale, 'guidesTitle')} subtitle={t(locale, 'guidesIntro')} onBack={onBack}>
        <AppText locale={locale} size={13} tone="tertiary" style={{ marginBottom: space.sm }}>
          {t(locale, 'guideSourcesNote')}
        </AppText>
        <Section locale={locale} title={t(locale, 'guidesTitle')} first={true}>
          {guideList.map(g => (
            <Pressable key={g.slug} accessibilityRole="button" onPress={() => { /* navigation would happen */ }} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: color.borderSubtle }}>
                <View style={{ width: 24, marginRight: space.sm }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.brand }} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText locale={locale} size={14}>{g.titleEn}</AppText>
                  <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: 2 }}>
                    {guideCategoryLabel(locale, g.category)}
                  </AppText>
                </View>
              </View>
            </Pressable>
          ))}
        </Section>
      </Page>
    );
  }

  if (!guide) {
    return (
      <Page locale={locale} title={t(locale, 'guidesTitle')} onBack={onBack}>
        <EmptyState locale={locale} title={t(locale, 'guideNotFound')} body={t(locale, 'missingFieldsBody')} />
      </Page>
    );
  }

  return (
    <Page locale={locale} title={guide.titleEn} onBack={onBack}>
      <AppText locale={locale} size={13} tone="tertiary" style={{ marginBottom: space.md }}>
        {t(locale, 'guideSourcesNote')}
      </AppText>
      <Section locale={locale} title={guideCategoryLabel(locale, guide.category)} first={true}>
        <AppText locale={locale} size={14} style={{ lineHeight: 22 }}>
          {locale === 'am' ? guide.bodyAm : guide.bodyEn}
        </AppText>
      </Section>
    </Page>
  );
}
