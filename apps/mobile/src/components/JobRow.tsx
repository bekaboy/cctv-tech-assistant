import { Pressable, View } from 'react-native';
import type { JobSummary } from '../data/sample';
import { t, stageLabel, stageProgress, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { formatEtbMinor, formatShortDate } from '../utils/format';
import { AppText } from './AppText';

export function JobRow({
  job,
  locale,
  onPress,
}: {
  job: JobSummary;
  locale: Locale;
  onPress: () => void;
}) {
  const { color } = useTheme();
  const title = t(locale, job.titleKey);
  const stage = stageLabel(locale, job.stageIndex);
  const progress = stageProgress(locale, job.stageIndex + 1, 8);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${job.number}, ${title}, ${stage}, ${progress}`}
      onPress={onPress}
      style={({ pressed }) => ({
        borderBottomWidth: 1,
        borderBottomColor: color.borderSubtle,
        paddingVertical: space.md,
        opacity: pressed ? 0.72 : 1,
      })}
    >
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          columnGap: space.sm,
          rowGap: space.xxs,
        }}
      >
        <AppText locale={locale} size={14} weight="medium" tabular latinOnly tone="secondary">
          {job.number}
        </AppText>
        <AppText locale={locale} size={12} tone="tertiary" tabular latinOnly>
          {`${t(locale, 'updated')} ${formatShortDate(locale, job.updatedAt)}`}
        </AppText>
      </View>

      <AppText locale={locale} size={18} weight="medium" style={{ marginTop: space.xxs }}>
        {title}
      </AppText>

      <View
        style={{
          marginTop: space.xxs,
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          columnGap: space.sm,
          rowGap: space.xxs,
        }}
      >
        <AppText locale={locale} size={14} tone="secondary">
          {`${stage} · ${progress}`}
        </AppText>
        {job.quoteMinor !== undefined ? (
          <AppText locale={locale} size={14} tone="secondary" tabular latinOnly>
            {formatEtbMinor(job.quoteMinor)}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}
