import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import type { Guide, GuideSummary } from '../catalogue/types';
import { AppText } from '../components/AppText';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { t, guideCategoryLabel, guideTitle } from '../i18n';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { space, useTheme } from '../theme';

export function GuideScreen({
  slug,
  onBack,
  onOpenGuide,
}: {
  slug: string;
  onBack: () => void;
  onOpenGuide: (slug: string) => void;
}) {
  const { locale } = useLocale();
  const { store } = useCatalogue();
  const { color } = useTheme();
  const [guide, setGuide] = useState<Guide | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [guideList, setGuideList] = useState<GuideSummary[]>([]);

  const load = useCallback(async () => {
    if (!store) return;
    setLoading(true);
    setError(false);
    try {
      if (slug) {
        const found = await store.guide(slug);
        setGuide(found);
      } else {
        const list = await store.guides();
        setGuideList(list);
      }
    } catch {
      setError(true);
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

  if (error) {
    return (
      <Page locale={locale} title={t(locale, 'guidesTitle')} onBack={onBack}>
        <EmptyState
          locale={locale}
          title={t(locale, 'loadFailed')}
          body={t(locale, 'guideSourcesNote')}
          actionLabel={t(locale, 'retry')}
          onAction={load}
        />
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
          {guideList.map(g => {
            const title = guideTitle(locale, g);
            return (
              <Pressable
                key={g.slug}
                accessibilityRole="button"
                accessibilityLabel={`${title}, ${t(locale, 'guideRead')}`}
                onPress={() => onOpenGuide(g.slug)}
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              >
                <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: color.borderSubtle }}>
                  <View style={{ width: 24, marginRight: space.sm }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.brand }} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <AppText locale={locale} size={14}>{title}</AppText>
                    <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: 2 }}>
                      {guideCategoryLabel(locale, g.category)}
                    </AppText>
                  </View>
                  <Icon name="chevron-right" size={16} color={color.text3} />
                </View>
              </Pressable>
            );
          })}
        </Section>
      </Page>
    );
  }

  if (!slug && guideList.length === 0) {
    return (
      <Page locale={locale} title={t(locale, 'guidesTitle')} onBack={onBack}>
        <EmptyState locale={locale} title={t(locale, 'noGuides')} body={t(locale, 'guideSourcesNote')} />
      </Page>
    );
  }

  if (!guide) {
    return (
      <Page locale={locale} title={t(locale, 'guidesTitle')} onBack={onBack}>
        <EmptyState
          locale={locale}
          title={t(locale, 'guideNotFound')}
          body={t(locale, 'missingFieldsBody')}
          actionLabel={t(locale, 'guidesTitle')}
          onAction={() => onOpenGuide('')}
        />
      </Page>
    );
  }

  return (
    <Page locale={locale} title={guideTitle(locale, guide)} onBack={onBack}>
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
