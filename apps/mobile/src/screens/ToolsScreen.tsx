import { ScrollView, View } from 'react-native';
import { AppText } from '../components/AppText';
import { t, type Locale, type LocaleCopy } from '../i18n';
import { space, useTheme } from '../theme';

const tools: { key: keyof LocaleCopy }[] = [
  { key: 'toolsCoverage' },
  { key: 'toolsSizing' },
  { key: 'toolsQuote' },
  { key: 'toolsReports' },
];

export function ToolsScreen({ locale }: { locale: Locale }) {
  const { color } = useTheme();

  return (
    <ScrollView
      contentContainerStyle={{
        width: '100%',
        maxWidth: 720,
        alignSelf: 'center',
        paddingHorizontal: space.md,
        paddingTop: space.lg,
        paddingBottom: space['3xl'],
      }}
    >
      <AppText locale={locale} size={15} tone="secondary" style={{ maxWidth: 560 }}>
        {t(locale, 'toolsLockedBody')}
      </AppText>

      <View style={{ marginTop: space.lg }}>
        {tools.map(tool => (
          <View
            key={tool.key}
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              columnGap: space.sm,
              rowGap: space.xxs,
              borderBottomWidth: 1,
              borderBottomColor: color.borderSubtle,
              paddingVertical: space.md,
            }}
          >
            <AppText locale={locale} size={16} weight="medium" style={{ flexShrink: 1 }}>
              {t(locale, tool.key)}
            </AppText>
            <AppText locale={locale} size={13} tone="tertiary">
              {t(locale, 'notAvailable')}
            </AppText>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
