import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import {
  describeSpecValue,
  importantSpecCoverage,
  missingImportantKeys,
  presentSectionKeys,
  specLabel,
  specSectionDefinitions,
  specSectionTitle,
} from '../catalogue/specView';
import type { DeviceDetail } from '../catalogue/types';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { DeviceDrawing } from '../components/DeviceDrawing';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { Page } from '../components/Page';
import { Section , KeyValueRow, InsetNote } from '../components/Section';
import { t, categoryLabel, statusLabel, compatibilityLabel, kindLabel } from '../i18n';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';
import { space, useTheme } from '../theme';
import { openExternal } from '../utils/openExternal';

export function DeviceDetailScreen({
  publicId,
  onBack,
  onWiringPress,
  onGuidePress,
}: {
  publicId: string;
  onBack: () => void;
  onWiringPress: (kind: 'poe' | 'analog' | 'network') => void;
  onGuidePress: (slug: string) => void;
}) {
  const { locale } = useLocale();
  const { store, addRecent, isSaved, toggleSaved } = useCatalogue();
  const { color } = useTheme();
  const [device, setDevice] = useState<DeviceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!store) return;
    setLoading(true);
    setError(null);
    try {
      const found = await store.getDevice(publicId);
      if (found) {
        setDevice(found);
        addRecent(publicId);
      } else {
        setError('not_found');
      }
    } catch {
      setError('failed');
    } finally {
      setLoading(false);
    }
  }, [store, publicId, addRecent]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleSaved = () => {
    if (!device) return;
    toggleSaved(device.publicId);
  };

  if (loading) {
    return (
      <Page locale={locale} title={t(locale, 'loading')} onBack={onBack}>
        <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
          <AppText locale={locale} size={14} tone="tertiary">{t(locale, 'loading')}</AppText>
        </View>
      </Page>
    );
  }

  if (error === 'failed') {
    return (
      <Page locale={locale} title={t(locale, 'deviceTitle')} onBack={onBack}>
        <EmptyState
          locale={locale}
          title={t(locale, 'devicesLoadFailed')}
          body={t(locale, 'missingFieldsBody')}
          actionLabel={t(locale, 'retry')}
          onAction={load}
        />
      </Page>
    );
  }

  if (error || !device) {
    return (
      <Page locale={locale} title={t(locale, 'deviceTitle')} onBack={onBack}>
        <EmptyState
          locale={locale}
          title={t(locale, 'deviceNotFound')}
          body={t(locale, 'missingFieldsBody')}
        />
      </Page>
    );
  }

  const savedStatus = isSaved(device.publicId);
  const specs = device.specs;
  const sections = specSectionDefinitions(device.kind);
  const missing = missingImportantKeys(device.kind, specs);
  const coverage = importantSpecCoverage(device.kind, specs);

  const openLink = async (url: string) => {
    const opened = await openExternal(url);
    if (!opened) Alert.alert(t(locale, 'linkOpenFailed'));
  };

  return (
    <Page locale={locale} title={device.title} subtitle={device.brand} onBack={onBack}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.sm }}>
        <View style={{ width: 60, height: 40, alignItems: 'center', justifyContent: 'center' }}>
          <DeviceDrawing kind={device.kind} category={device.category} width={60} height={40} detail />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText locale={locale} size={14} tone="tertiary" latinOnly>
            {device.publicId}
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xxs, alignItems: 'center' }}>
            <AppText locale={locale} size={12} tone="secondary">{kindLabel(locale, device.kind)}</AppText>
            <View style={{ width: 1, height: 12, backgroundColor: color.borderSubtle }} />
            <AppText locale={locale} size={12} tone="secondary">{categoryLabel(locale, device.category)}</AppText>
            {device.status && (
              <>
                <View style={{ width: 1, height: 12, backgroundColor: color.borderSubtle }} />
                <AppText locale={locale} size={12} tone="secondary">{statusLabel(locale, device.status)!}</AppText>
              </>
            )}
          </View>
        </View>
        <ActionButton
          locale={locale}
          label={savedStatus ? t(locale, 'removeDevice') : t(locale, 'saveDevice')}
          variant={savedStatus ? 'secondary' : 'primary'}
          onPress={handleToggleSaved}
          icon={savedStatus ? 'bookmark' : undefined}
        />
      </View>

      {device.aliases.length > 0 && (
        <InsetNote locale={locale} title={t(locale, 'alsoKnownAs')} body={device.aliases.join(', ')} />
      )}

      {device.categoryNote && (
        <InsetNote locale={locale} title={t(locale, 'sourceNote')} body={device.categoryNote} />
      )}

      {Object.keys(specs).length === 0 && (
        <Section locale={locale} title={t(locale, 'technicalSpecs')} first={!device.aliases.length && !device.categoryNote}>
          <EmptyState
            locale={locale}
            title={t(locale, 'noSpecifications')}
            body={t(locale, 'noSpecificationsBody')}
          />
          <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
            {t(locale, 'sourceClaimsNote')}
          </AppText>
        </Section>
      )}

      {Object.keys(specs).length > 0 && (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.xs }}>
            <AppText locale={locale} size={14} weight="semibold">{t(locale, 'technicalSpecs')}</AppText>
            <AppText locale={locale} size={12} tone="tertiary">
              {t(locale, 'specificationCoverage')}: {coverage.present} / {coverage.total}
            </AppText>
          </View>
          {sections.map(section => {
            const presentKeys = presentSectionKeys(device.kind, specs, section);
            if (presentKeys.length === 0) return null;
            return (
              <Section locale={locale} key={section.key} title={specSectionTitle(locale, section)} first={false}>
                {presentKeys.map(key => {
                  const view = describeSpecValue(locale, key, specs[key]);
                  if (!view) return null;
                  if (view.text) return <KeyValueRow key={key} locale={locale} label={specLabel(locale, key)} value={view.text} latin />;
                  if (view.fields) return (
                    <View key={key}>
                      {view.fields.map((field, i) => (
                        <KeyValueRow key={i} locale={locale} label={field.label} value={field.value} latin />
                      ))}
                    </View>
                  );
                  if (view.table) return (
                    <View key={key} style={{ marginTop: space.xs }}>
                      <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: color.borderSubtle }}>
                        {view.table.head.map((h, i) => (
                          <View key={i} style={{ flex: 1, padding: space.xs }}>
                            <AppText locale={locale} size={11} weight="medium" tone="secondary">{h}</AppText>
                          </View>
                        ))}
                      </View>
                      {view.table.rows.map((row, ri) => (
                        <View key={ri} style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: color.borderSubtle }}>
                          {row.map((cell, ci) => (
                            <View key={ci} style={{ flex: 1, padding: space.xs }}>
                              <AppText locale={locale} size={12}>{cell}</AppText>
                            </View>
                          ))}
                        </View>
                      ))}
                    </View>
                  );
                  if (view.items) return (
                    <View key={key} style={{ marginTop: space.xs }}>
                      {view.items.map((item, i) => (
                        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: space.xxs }}>
                          <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: color.text3, marginRight: space.sm }} />
                          <AppText locale={locale} size={13}>{item}</AppText>
                        </View>
                      ))}
                    </View>
                  );
                  return null;
                })}
              </Section>
            );
          })}
          <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
            {t(locale, 'sourceClaimsNote')}
          </AppText>
        </>
      )}

      {missing.length > 0 && (
        <InsetNote locale={locale} title={t(locale, 'missingFields')} body={missing.map(k => specLabel(locale, k)).join(', ')} />
      )}

      {device.links.length > 0 && (
        <Section locale={locale} title={t(locale, 'officialLinks')}>
          {device.links.map((link, i) => (
            <Pressable key={i} accessibilityRole="link" accessibilityLabel={link.title} onPress={() => openLink(link.url)} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: color.borderSubtle }}>
                <Icon name="external" size={18} color={color.brand} />
                <AppText locale={locale} size={14} tone="brand" style={{ marginLeft: space.sm }}>{link.title}</AppText>
              </View>
            </Pressable>
          ))}
          <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
            {t(locale, 'linksOpenNote')}
          </AppText>
        </Section>
      )}

      {device.links.length === 0 && (
        <InsetNote locale={locale} title={t(locale, 'noLinks')} body={t(locale, 'noLinksBody')} />
      )}

      {device.compatibility.length > 0 && (
        <Section locale={locale} title={t(locale, 'compatibility')}>
          {device.compatibility.map((item, i) => {
            const stateColors: Record<string, string> = {
              documented_compatible: color.brand,
              likely_compatible_test_required: color.warning,
              known_limitation: color.danger,
              insufficient_data: color.text3,
              source_claim: color.text2,
            };
            const dotColor = stateColors[item.state] ?? color.brand;
            return (
              <View key={i} style={{ paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: color.borderSubtle }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  <View style={{ width: 24, marginRight: space.sm, alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dotColor }} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <AppText locale={locale} size={14}>{item.targetLabel}</AppText>
                    <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: 2 }}>
                      {compatibilityLabel(locale, item.state)}
                    </AppText>
                    {item.note && (
                      <AppText locale={locale} size={12} tone="secondary" style={{ marginTop: space.xxs }}>
                        {item.note}
                      </AppText>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
          <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
            {t(locale, 'compatibilityNote')}
          </AppText>
        </Section>
      )}

      {device.compatibility.length === 0 && (
        <InsetNote locale={locale} title={t(locale, 'noCompatibility')} body={t(locale, 'noCompatibilityBody')} />
      )}

      <Section locale={locale} title={t(locale, 'lifecycle')}>
        <KeyValueRow locale={locale} label={t(locale, 'dataset')} value={device.dataset} latin />
        {device.releaseYear && <KeyValueRow locale={locale} label={t(locale, 'releaseYear')} value={String(device.releaseYear)} latin />}
        {device.endSaleYear && <KeyValueRow locale={locale} label={t(locale, 'endSale')} value={String(device.endSaleYear)} latin />}
        {device.endSupportYear && <KeyValueRow locale={locale} label={t(locale, 'endSupport')} value={String(device.endSupportYear)} latin />}
        {device.lastVerified && <KeyValueRow locale={locale} label={t(locale, 'lastVerified')} value={device.lastVerified} latin />}
        {device.sourceUrl && (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`${t(locale, 'primarySource')}: ${device.sourceUrl}`}
            onPress={() => openLink(device.sourceUrl!)}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: color.borderSubtle }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <AppText locale={locale} size={13} tone="secondary">{t(locale, 'primarySource')}</AppText>
                <AppText locale={locale} size={13} tone="brand" latinOnly style={{ marginTop: 2 }}>
                  {device.sourceUrl}
                </AppText>
              </View>
              <Icon name="external" size={16} color={color.text3} />
            </View>
          </Pressable>
        )}
        <KeyValueRow locale={locale} label={t(locale, 'sourceCount')} value={String(device.sourceCount)} latin />
      </Section>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, marginTop: space.md }}>
        {device.kind === 'camera' && (
          <ActionButton locale={locale} label={t(locale, 'wiringPoePlate')} variant="secondary" onPress={() => onWiringPress('poe')} />
        )}
        {device.kind === 'recorder' && (
          <ActionButton locale={locale} label={t(locale, 'wiringAnalogPlate')} variant="secondary" onPress={() => onWiringPress('analog')} />
        )}
        {device.kind === 'network' && (
          <ActionButton locale={locale} label={t(locale, 'wiringNetworkPlate')} variant="secondary" onPress={() => onWiringPress('network')} />
        )}
        <ActionButton locale={locale} label={t(locale, 'guidesTitle')} variant="secondary" onPress={() => onGuidePress('')} />
      </View>
    </Page>
  );
}

