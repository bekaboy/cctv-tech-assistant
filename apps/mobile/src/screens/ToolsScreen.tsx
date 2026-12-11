import { useState } from 'react';
import { Keyboard, View, TextInput } from 'react-native';
import { t, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { formatDecimal, formatTb } from '../catalogue/format';
import { AppText } from '../components/AppText';
import { Page } from '../components/Page';
import { Section } from '../components/Section';
import { ActionButton } from '../components/ActionButton';
import { KeyValueRow } from '../components/Section';
import { poeBudget, storageEstimate, subnetInfo } from '../tools/calculators';
import { useCatalogue } from '../state/CatalogueProvider';
import { useLocale } from '../state/LocaleProvider';

export function ToolsScreen({
  onWiringPress,
  onGuidesPress,
}: {
  onWiringPress: (kind: 'poe' | 'analog' | 'network') => void;
  onGuidesPress: () => void;
}) {
  const { locale } = useLocale();
  const { color } = useTheme();

  // PoE calculator
  const [poeBudgetW, setPoeBudgetW] = useState('130');
  const [poeLoadW, setPoeLoadW] = useState('7.5');
  const [poeCount, setPoeCount] = useState('8');
  const [poeResult, setPoeResult] = useState<ReturnType<typeof poeBudget> | null>(null);

  const handlePoe = () => {
    const budget = parseFloat(poeBudgetW);
    const load = parseFloat(poeLoadW);
    const count = parseInt(poeCount, 10);
    const result = poeBudget(budget, load, count);
    setPoeResult(result);
    Keyboard.dismiss();
  };

  // Storage calculator
  const [storageBitrate, setStorageBitrate] = useState('4');
  const [storageCameras, setStorageCameras] = useState('8');
  const [storageDays, setStorageDays] = useState('14');
  const [storageHours, setStorageHours] = useState('24');
  const [storageResult, setStorageResult] = useState<ReturnType<typeof storageEstimate> | null>(null);

  const handleStorage = () => {
    const bitrate = parseFloat(storageBitrate);
    const cameras = parseInt(storageCameras, 10);
    const days = parseInt(storageDays, 10);
    const hours = parseInt(storageHours, 10);
    const result = storageEstimate(bitrate, cameras, days, hours);
    setStorageResult(result);
    Keyboard.dismiss();
  };

  // Subnet calculator
  const [subnetAddress, setSubnetAddress] = useState('192.168.1.10');
  const [subnetPrefix, setSubnetPrefix] = useState('24');
  const [subnetResult, setSubnetResult] = useState<ReturnType<typeof subnetInfo> | null>(null);

  const handleSubnet = () => {
    const prefix = parseInt(subnetPrefix, 10);
    const result = subnetInfo(subnetAddress, prefix);
    setSubnetResult(result);
    Keyboard.dismiss();
  };

  return (
    <Page locale={locale} title={t(locale, 'toolsTitle')} subtitle={t(locale, 'toolsIntro')}>
      <Section locale={locale} title={t(locale, 'toolPoe')} first={true}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
          {t(locale, 'toolPoeBody')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.sm }}>
          <View style={{ flex: 1, minWidth: 140 }}>
            <AppText locale={locale} size={13} tone="secondary">{t(locale, 'poeBudgetLabel')}</AppText>
            <TextInput
              value={poeBudgetW}
              onChangeText={setPoeBudgetW}
              keyboardType="numeric"
              style={inputStyle}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <AppText locale={locale} size={13} tone="secondary">{t(locale, 'poeLoadLabel')}</AppText>
            <TextInput
              value={poeLoadW}
              onChangeText={setPoeLoadW}
              keyboardType="decimal-pad"
              style={inputStyle}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <AppText locale={locale} size={13} tone="secondary">{t(locale, 'poeCountLabel')}</AppText>
            <TextInput
              value={poeCount}
              onChangeText={setPoeCount}
              keyboardType="numeric"
              style={inputStyle}
            />
          </View>
        </View>
        <ActionButton locale={locale} label={t(locale, 'calculate')} onPress={handlePoe} />
        {poeResult && (
          <View style={{ marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: color.borderSubtle }}>
            <AppText locale={locale} size={14} weight="semibold">{t(locale, 'result')}</AppText>
            <KeyValueRow locale={locale} label={t(locale, 'poeTotal')} value={`${formatDecimal(poeResult.totalW, 2)} W`} latin />
            <KeyValueRow locale={locale} label={t(locale, 'poeHeadroom')} value={`${formatDecimal(poeResult.headroomW, 2)} W`} latin />
            <KeyValueRow locale={locale} label={t(locale, 'poeUtilisation')} value={`${Math.round(poeResult.utilisation * 100)}%`} latin />
            <AppText locale={locale} size={13} tone={poeResult.overBudget ? 'danger' : 'brand'} style={{ marginTop: space.xs }}>
              {poeResult.overBudget ? t(locale, 'poeOverBudget') : t(locale, 'poeWithinBudget')}
            </AppText>
            <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
              {t(locale, 'poeAssumption')}
            </AppText>
          </View>
        )}
        {poeBudgetW && !poeResult && (
          <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
            {t(locale, 'poeAssumption')}
          </AppText>
        )}
      </Section>

      <Section locale={locale} title={t(locale, 'toolStorage')}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
          {t(locale, 'toolStorageBody')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.sm }}>
          <View style={{ flex: 1, minWidth: 140 }}>
            <AppText locale={locale} size={13} tone="secondary">{t(locale, 'storageBitrate')}</AppText>
            <TextInput
              value={storageBitrate}
              onChangeText={setStorageBitrate}
              keyboardType="decimal-pad"
              style={inputStyle}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <AppText locale={locale} size={13} tone="secondary">{t(locale, 'storageCameras')}</AppText>
            <TextInput
              value={storageCameras}
              onChangeText={setStorageCameras}
              keyboardType="numeric"
              style={inputStyle}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <AppText locale={locale} size={13} tone="secondary">{t(locale, 'storageDays')}</AppText>
            <TextInput
              value={storageDays}
              onChangeText={setStorageDays}
              keyboardType="numeric"
              style={inputStyle}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <AppText locale={locale} size={13} tone="secondary">{t(locale, 'storageHours')}</AppText>
            <TextInput
              value={storageHours}
              onChangeText={setStorageHours}
              keyboardType="numeric"
              style={inputStyle}
            />
          </View>
        </View>
        <ActionButton locale={locale} label={t(locale, 'calculate')} onPress={handleStorage} />
        {storageResult && (
          <View style={{ marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: color.borderSubtle }}>
            <AppText locale={locale} size={14} weight="semibold">{t(locale, 'result')}</AppText>
            <KeyValueRow locale={locale} label={t(locale, 'storageTotal')} value={formatTb(storageResult.tb)} latin />
            <KeyValueRow locale={locale} label={t(locale, 'storageHeadroom')} value={formatTb(storageResult.withHeadroomTb)} latin />
            <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
              {t(locale, 'storageAssumption')}
            </AppText>
          </View>
        )}
      </Section>

      <Section locale={locale} title={t(locale, 'toolSubnet')}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
          {t(locale, 'toolSubnetBody')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.sm }}>
          <View style={{ flex: 1, minWidth: 140 }}>
            <AppText locale={locale} size={13} tone="secondary">{t(locale, 'subnetAddress')}</AppText>
            <TextInput
              value={subnetAddress}
              onChangeText={setSubnetAddress}
              keyboardType="decimal-pad"
              style={inputStyle}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <AppText locale={locale} size={13} tone="secondary">{t(locale, 'subnetPrefix')}</AppText>
            <TextInput
              value={subnetPrefix}
              onChangeText={setSubnetPrefix}
              keyboardType="numeric"
              style={inputStyle}
            />
          </View>
        </View>
        <ActionButton locale={locale} label={t(locale, 'calculate')} onPress={handleSubnet} />
        {subnetResult && (
          <View style={{ marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: color.borderSubtle }}>
            <AppText locale={locale} size={14} weight="semibold">{t(locale, 'result')}</AppText>
            <KeyValueRow locale={locale} label={t(locale, 'subnetNetwork')} value={subnetResult.network} latin />
            <KeyValueRow locale={locale} label={t(locale, 'subnetBroadcast')} value={subnetResult.broadcast} latin />
            <KeyValueRow locale={locale} label={t(locale, 'subnetFirst')} value={subnetResult.first} latin />
            <KeyValueRow locale={locale} label={t(locale, 'subnetLast')} value={subnetResult.last} latin />
            <KeyValueRow locale={locale} label={t(locale, 'subnetHosts')} value={formatDecimal(subnetResult.hosts, 0)} latin />
            <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xs }}>
              {t(locale, 'subnetNote')}
            </AppText>
          </View>
        )}
      </Section>

      <Section locale={locale} title={t(locale, 'toolWiring')}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
          {t(locale, 'toolWiringBody')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
          <ActionButton locale={locale} label={t(locale, 'wiringPoePlate')} variant="secondary" onPress={() => onWiringPress('poe')} />
          <ActionButton locale={locale} label={t(locale, 'wiringAnalogPlate')} variant="secondary" onPress={() => onWiringPress('analog')} />
          <ActionButton locale={locale} label={t(locale, 'wiringNetworkPlate')} variant="secondary" onPress={() => onWiringPress('network')} />
        </View>
      </Section>

      <Section locale={locale} title={t(locale, 'toolGuides')}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
          {t(locale, 'toolGuidesBody')}
        </AppText>
        <ActionButton locale={locale} label={t(locale, 'guidesTitle')} variant="secondary" onPress={onGuidesPress} />
      </Section>
    </Page>
  );
}

const inputStyle = {
  minHeight: 48,
  marginTop: space.xxs,
  paddingHorizontal: space.sm,
  paddingVertical: space.xs,
  backgroundColor: 'var(--surface-1)',
  borderWidth: 1,
  borderColor: 'var(--border-control)',
  borderRadius: 8,
};
