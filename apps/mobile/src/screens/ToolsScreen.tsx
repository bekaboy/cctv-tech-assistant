import { useState } from 'react';
import { Keyboard, View } from 'react-native';
import { formatDecimal, formatTb } from '../catalogue/format';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { TextField } from '../components/Field';
import { Page } from '../components/Page';
import { Section , KeyValueRow } from '../components/Section';
import { t } from '../i18n';
import { useLocale } from '../state/LocaleProvider';
import { space, useTheme } from '../theme';
import { poeBudget, parseIpv4, storageEstimate, subnetInfo } from '../tools/calculators';
import { parseDecimalInput, parseIntegerInput } from '../tools/input';

type PoeField = 'budget' | 'load' | 'count';
type StorageField = 'bitrate' | 'cameras' | 'days' | 'hours';
type SubnetField = 'address' | 'prefix';

export function ToolsScreen({
  onWiringPress,
  onGuidesPress,
}: {
  onWiringPress: (kind: 'poe' | 'analog' | 'network') => void;
  onGuidesPress: () => void;
}) {
  const { locale } = useLocale();
  const { color } = useTheme();

  const [poeBudgetW, setPoeBudgetW] = useState('130');
  const [poeLoadW, setPoeLoadW] = useState('7.5');
  const [poeCount, setPoeCount] = useState('8');
  const [poeResult, setPoeResult] = useState<ReturnType<typeof poeBudget> | null>(null);
  const [poeErrors, setPoeErrors] = useState<Partial<Record<PoeField, string>>>({});

  const handlePoe = () => {
    Keyboard.dismiss();
    const budget = parseDecimalInput(poeBudgetW);
    const load = parseDecimalInput(poeLoadW);
    const count = parseIntegerInput(poeCount);
    const errors: Partial<Record<PoeField, string>> = {
      budget: budget > 0 ? undefined : t(locale, 'enterPositiveNumber'),
      load: load >= 0 ? undefined : t(locale, 'enterNonNegativeNumber'),
      count: Number.isInteger(count) && count > 0 ? undefined : t(locale, 'enterPositiveWhole'),
    };
    setPoeErrors(errors);
    setPoeResult(errors.budget || errors.load || errors.count ? null : poeBudget(budget, load, count));
  };

  const resetPoe = () => {
    setPoeBudgetW('130');
    setPoeLoadW('7.5');
    setPoeCount('8');
    setPoeResult(null);
    setPoeErrors({});
  };

  const [storageBitrate, setStorageBitrate] = useState('4');
  const [storageCameras, setStorageCameras] = useState('8');
  const [storageDays, setStorageDays] = useState('14');
  const [storageHours, setStorageHours] = useState('24');
  const [storageResult, setStorageResult] = useState<ReturnType<typeof storageEstimate> | null>(null);
  const [storageErrors, setStorageErrors] = useState<Partial<Record<StorageField, string>>>({});

  const handleStorage = () => {
    Keyboard.dismiss();
    const bitrate = parseDecimalInput(storageBitrate);
    const cameras = parseIntegerInput(storageCameras);
    const days = parseIntegerInput(storageDays);
    const hours = parseIntegerInput(storageHours);
    const errors: Partial<Record<StorageField, string>> = {
      bitrate: bitrate > 0 ? undefined : t(locale, 'enterPositiveNumber'),
      cameras: Number.isInteger(cameras) && cameras > 0 ? undefined : t(locale, 'enterPositiveWhole'),
      days: Number.isInteger(days) && days > 0 ? undefined : t(locale, 'enterPositiveWhole'),
      hours:
        Number.isInteger(hours) && hours >= 1 && hours <= 24
          ? undefined
          : t(locale, 'enterHoursRange'),
    };
    setStorageErrors(errors);
    setStorageResult(
      errors.bitrate || errors.cameras || errors.days || errors.hours
        ? null
        : storageEstimate(bitrate, cameras, days, hours),
    );
  };

  const resetStorage = () => {
    setStorageBitrate('4');
    setStorageCameras('8');
    setStorageDays('14');
    setStorageHours('24');
    setStorageResult(null);
    setStorageErrors({});
  };

  const [subnetAddress, setSubnetAddress] = useState('192.168.1.10');
  const [subnetPrefix, setSubnetPrefix] = useState('24');
  const [subnetResult, setSubnetResult] = useState<ReturnType<typeof subnetInfo> | null>(null);
  const [subnetErrors, setSubnetErrors] = useState<Partial<Record<SubnetField, string>>>({});

  const handleSubnet = () => {
    Keyboard.dismiss();
    const prefix = parseIntegerInput(subnetPrefix);
    const errors: Partial<Record<SubnetField, string>> = {
      address: parseIpv4(subnetAddress) !== null ? undefined : t(locale, 'enterIpv4'),
      prefix:
        Number.isInteger(prefix) && prefix >= 0 && prefix <= 32
          ? undefined
          : t(locale, 'enterPrefixRange'),
    };
    setSubnetErrors(errors);
    setSubnetResult(
      errors.address || errors.prefix ? null : subnetInfo(subnetAddress, prefix),
    );
  };

  const resetSubnet = () => {
    setSubnetAddress('192.168.1.10');
    setSubnetPrefix('24');
    setSubnetResult(null);
    setSubnetErrors({});
  };

  return (
    <Page locale={locale} title={t(locale, 'toolsTitle')} subtitle={t(locale, 'toolsIntro')}>
      <Section locale={locale} title={t(locale, 'toolPoe')} first={true}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
          {t(locale, 'toolPoeBody')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.sm }}>
          <View style={{ flex: 1, minWidth: 140 }}>
            <TextField
              locale={locale}
              label={t(locale, 'poeBudgetLabel')}
              value={poeBudgetW}
              onChangeText={value => {
                setPoeBudgetW(value);
                setPoeErrors(previous => ({ ...previous, budget: undefined }));
                setPoeResult(null);
              }}
              keyboardType="decimal-pad"
              autoCapitalize="none"
              error={poeErrors.budget}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <TextField
              locale={locale}
              label={t(locale, 'poeLoadLabel')}
              value={poeLoadW}
              onChangeText={value => {
                setPoeLoadW(value);
                setPoeErrors(previous => ({ ...previous, load: undefined }));
                setPoeResult(null);
              }}
              keyboardType="decimal-pad"
              autoCapitalize="none"
              error={poeErrors.load}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <TextField
              locale={locale}
              label={t(locale, 'poeCountLabel')}
              value={poeCount}
              onChangeText={value => {
                setPoeCount(value);
                setPoeErrors(previous => ({ ...previous, count: undefined }));
                setPoeResult(null);
              }}
              keyboardType="numeric"
              autoCapitalize="none"
              error={poeErrors.count}
            />
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
          <ActionButton locale={locale} label={t(locale, 'calculate')} onPress={handlePoe} />
          <ActionButton locale={locale} label={t(locale, 'reset')} variant="secondary" onPress={resetPoe} />
        </View>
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
      </Section>

      <Section locale={locale} title={t(locale, 'toolStorage')}>
        <AppText locale={locale} size={13} tone="secondary" style={{ marginBottom: space.sm }}>
          {t(locale, 'toolStorageBody')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.sm }}>
          <View style={{ flex: 1, minWidth: 140 }}>
            <TextField
              locale={locale}
              label={t(locale, 'storageBitrate')}
              value={storageBitrate}
              onChangeText={value => {
                setStorageBitrate(value);
                setStorageErrors(previous => ({ ...previous, bitrate: undefined }));
                setStorageResult(null);
              }}
              keyboardType="decimal-pad"
              autoCapitalize="none"
              error={storageErrors.bitrate}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <TextField
              locale={locale}
              label={t(locale, 'storageCameras')}
              value={storageCameras}
              onChangeText={value => {
                setStorageCameras(value);
                setStorageErrors(previous => ({ ...previous, cameras: undefined }));
                setStorageResult(null);
              }}
              keyboardType="numeric"
              autoCapitalize="none"
              error={storageErrors.cameras}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <TextField
              locale={locale}
              label={t(locale, 'storageDays')}
              value={storageDays}
              onChangeText={value => {
                setStorageDays(value);
                setStorageErrors(previous => ({ ...previous, days: undefined }));
                setStorageResult(null);
              }}
              keyboardType="numeric"
              autoCapitalize="none"
              error={storageErrors.days}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <TextField
              locale={locale}
              label={t(locale, 'storageHours')}
              value={storageHours}
              onChangeText={value => {
                setStorageHours(value);
                setStorageErrors(previous => ({ ...previous, hours: undefined }));
                setStorageResult(null);
              }}
              keyboardType="numeric"
              autoCapitalize="none"
              error={storageErrors.hours}
            />
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
          <ActionButton locale={locale} label={t(locale, 'calculate')} onPress={handleStorage} />
          <ActionButton locale={locale} label={t(locale, 'reset')} variant="secondary" onPress={resetStorage} />
        </View>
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
            <TextField
              locale={locale}
              label={t(locale, 'subnetAddress')}
              value={subnetAddress}
              onChangeText={value => {
                setSubnetAddress(value);
                setSubnetErrors(previous => ({ ...previous, address: undefined }));
                setSubnetResult(null);
              }}
              keyboardType="decimal-pad"
              autoCapitalize="none"
              error={subnetErrors.address}
            />
          </View>
          <View style={{ flex: 1, minWidth: 140 }}>
            <TextField
              locale={locale}
              label={t(locale, 'subnetPrefix')}
              value={subnetPrefix}
              onChangeText={value => {
                setSubnetPrefix(value);
                setSubnetErrors(previous => ({ ...previous, prefix: undefined }));
                setSubnetResult(null);
              }}
              keyboardType="numeric"
              autoCapitalize="none"
              error={subnetErrors.prefix}
            />
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
          <ActionButton locale={locale} label={t(locale, 'calculate')} onPress={handleSubnet} />
          <ActionButton locale={locale} label={t(locale, 'reset')} variant="secondary" onPress={resetSubnet} />
        </View>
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
