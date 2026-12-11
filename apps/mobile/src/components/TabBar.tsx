import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SvgRoot, { Circle, Line, Path, Rect } from 'react-native-svg';
import { t, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { AppText } from './AppText';

export type TabKey = 'find' | 'library' | 'saved' | 'tools' | 'more';

const tabs: { key: TabKey; labelKey: keyof LocaleCopy }[] = [
  { key: 'find', labelKey: 'tabFind' },
  { key: 'library', labelKey: 'tabLibrary' },
  { key: 'saved', labelKey: 'tabSaved' },
  { key: 'tools', labelKey: 'tabTools' },
  { key: 'more', labelKey: 'tabMore' },
];

type LocaleCopy = {
  tabFind: string;
  tabLibrary: string;
  tabSaved: string;
  tabTools: string;
  tabMore: string;
};

function TabIcon({ tab, color }: { tab: TabKey; color: string }) {
  const common = { stroke: color, strokeWidth: 1.5, fill: 'none' as const };
  return (
    <SvgRoot width={20} height={20} viewBox="0 0 20 20" accessible={false}>
      {tab === 'find' ? (
        <>
          <Circle cx={10} cy={10} r={6} {...common} />
          <Line x1={14} y1={14} x2={17} y2={17} {...common} />
        </>
      ) : null}
      {tab === 'library' ? (
        <>
          <Rect x={3} y={4} width={14} height={13} rx={1.5} {...common} />
          <Line x1={3} y1={8} x2={17} y2={8} {...common} />
          <Line x1={7} y1={2.5} x2={7} y2={5.5} {...common} />
          <Line x1={13} y1={2.5} x2={13} y2={5.5} {...common} />
        </>
      ) : null}
      {tab === 'saved' ? (
        <>
          <Path d="M5 4h10v16l-5-3.5L5 20z" {...common} />
        </>
      ) : null}
      {tab === 'tools' ? (
        <>
          <Circle cx={10} cy={10} r={3} {...common} />
          <Line x1={10} y1={2.5} x2={10} y2={5} {...common} />
          <Line x1={10} y1={15} x2={10} y2={17.5} {...common} />
          <Line x1={2.5} y1={10} x2={5} y2={10} {...common} />
          <Line x1={15} y1={10} x2={17.5} y2={10} {...common} />
        </>
      ) : null}
      {tab === 'more' ? (
        <>
          <Circle cx={4} cy={10} r={1.2} {...common} />
          <Circle cx={10} cy={10} r={1.2} {...common} />
          <Circle cx={16} cy={10} r={1.2} {...common} />
        </>
      ) : null}
    </SvgRoot>
  );
}

export function AppTabBar({
  locale,
  active,
  onChange,
}: {
  locale: Locale;
  active: TabKey;
  onChange: (tab: TabKey) => void;
}) {
  const { color, scale } = useTheme();
  const labelSize = (11 * Math.min(scale, 1.2)) / scale;

  return (
    <SafeAreaView
      edges={['bottom']}
      style={{
        borderTopWidth: 1,
        borderTopColor: color.borderSubtle,
        backgroundColor: color.bg,
      }}
    >
      <View style={{ flexDirection: 'row' }} accessibilityRole="tablist">
        {tabs.map(tab => {
          const selected = tab.key === active;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityLabel={t(locale, tab.labelKey)}
              accessibilityState={{ selected }}
              onPress={() => onChange(tab.key)}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: 56,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: space.xxs,
                paddingHorizontal: space.xxs,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <TabIcon tab={tab.key} color={selected ? color.brand : color.text3} />
              <AppText
                locale={locale}
                size={labelSize}
                weight={selected ? 'medium' : 'regular'}
                tone={selected ? 'primary' : 'tertiary'}
                numberOfLines={1}
                style={{ marginTop: 2, maxWidth: '100%', textAlign: 'center' }}
              >
                {t(locale, tab.labelKey)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
