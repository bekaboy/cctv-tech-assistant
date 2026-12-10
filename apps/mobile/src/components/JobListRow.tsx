import { Pressable, View } from 'react-native';
import { stageIndex, type Job } from '../domain/job';
import { stageLabel, stageProgress, t, type Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { formatShortDate } from '../utils/format';
import { jobTypeLabel } from '../utils/jobLabels';
import { AppText } from './AppText';

export interface JobListRowProps {
  locale: Locale;
  job: Job;
  customerName: string;
  siteName: string;
  onPress: () => void;
}

export function JobListRow({ locale, job, customerName, siteName, onPress }: JobListRowProps) {
  const { color } = useTheme();
  const index = stageIndex(job.stage);
  const stage = stageLabel(locale, index);
  const progress = stageProgress(locale, index + 1, 8);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t(locale, 'openJobA11y')}: ${job.reference}, ${customerName}, ${stage}`}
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
          {job.reference}
        </AppText>
        <AppText locale={locale} size={12} tone="tertiary" tabular latinOnly>
          {`${t(locale, 'updated')} ${formatShortDate(locale, job.updatedAt)}`}
        </AppText>
      </View>

      <AppText locale={locale} size={18} weight="medium" style={{ marginTop: space.xxs }}>
        {customerName}
      </AppText>

      <AppText locale={locale} size={14} tone="secondary" style={{ marginTop: 2 }}>
        {siteName}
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
        <AppText locale={locale} size={13} tone="secondary">
          {`${stage} · ${progress}`}
        </AppText>
        <AppText locale={locale} size={13} tone="tertiary">
          {jobTypeLabel(locale, job.jobType)}
        </AppText>
      </View>
    </Pressable>
  );
}
