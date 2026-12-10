import { ScrollView, View } from 'react-native';
import { AppText } from '../components/AppText';
import { SignatureRule } from '../components/SignatureRule';
import { StatusDot } from '../components/StatusDot';
import { t, type Locale } from '../i18n';
import { radii, space, useTheme } from '../theme';

export function EquipmentScreen({ locale }: { locale: Locale }) {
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
      <View
        style={{
          backgroundColor: color.surface1,
          borderWidth: 1,
          borderColor: color.borderSubtle,
          borderRadius: radii.md,
          padding: space.lg,
        }}
      >
        <AppText accessibilityRole="header" locale={locale} size={18} weight="medium">
          {t(locale, 'equipmentLockedTitle')}
        </AppText>
        <AppText
          locale={locale}
          size={15}
          tone="secondary"
          style={{ marginTop: space.xs, maxWidth: 560 }}
        >
          {t(locale, 'equipmentLockedBody')}
        </AppText>
      </View>

      <AppText locale={locale} size={14} tone="secondary" style={{ marginTop: space.lg }}>
        {t(locale, 'equipmentDeferred')}
      </AppText>

      <SignatureRule offset={space['2xl']} />
      <View
        style={{
          marginTop: space.md,
          flexDirection: 'row',
          alignItems: 'flex-start',
          columnGap: space.xs,
        }}
      >
        <View style={{ paddingTop: space.xxs }}>
          <StatusDot tone="neutral" />
        </View>
        <AppText locale={locale} size={12} tone="tertiary" style={{ flexShrink: 1, maxWidth: 560 }}>
          {t(locale, 'localOnlyJobNote')}
        </AppText>
      </View>
    </ScrollView>
  );
}
