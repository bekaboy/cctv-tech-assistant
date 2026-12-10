import { ScrollView, View } from 'react-native';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { JobListRow } from '../components/JobListRow';
import { SignatureRule } from '../components/SignatureRule';
import { StageRule } from '../components/StageRule';
import { StatusDot } from '../components/StatusDot';
import { evaluateGate, stageIndex, type Job } from '../domain/job';
import { stageLabel, stageProgress, t, type Locale } from '../i18n';
import type { JobListItem, JobsLoadState } from '../state/JobProvider';
import { radii, space, useTheme } from '../theme';
import { gateItemLabel } from '../utils/jobLabels';

function gateSummary(locale: Locale, job: Job): string {
  const gate = evaluateGate(job.stage, job);
  if (gate.items.length === 0) return t(locale, 'gateLockedLaterBody');
  const missing = gate.items
    .filter(item => !item.complete)
    .map(item => gateItemLabel(locale, item.key));
  if (missing.length === 0) return t(locale, 'statusComplete');
  return `${t(locale, 'gateMissing')}: ${missing.join(', ')}`;
}

export function TodayHomeScreen({
  locale,
  state,
  jobs,
  onOpenJob,
  onNewLead,
  onRetry,
}: {
  locale: Locale;
  state: JobsLoadState;
  jobs: JobListItem[];
  onOpenJob: (jobId: string) => void;
  onNewLead: () => void;
  onRetry: () => void;
}) {
  const { color } = useTheme();

  if (state === 'loading') {
    return (
      <View style={{ padding: space.md }}>
        <AppText locale={locale} size={16} tone="secondary">
          {t(locale, 'loading')}
        </AppText>
      </View>
    );
  }

  if (state === 'error') {
    return (
      <View style={{ padding: space.md }}>
        <AppText locale={locale} size={18} weight="medium">
          {t(locale, 'loadFailed')}
        </AppText>
        <View style={{ marginTop: space.md, alignSelf: 'flex-start' }}>
          <ActionButton locale={locale} label={t(locale, 'retry')} onPress={onRetry} />
        </View>
      </View>
    );
  }

  if (jobs.length === 0) {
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
        <AppText accessibilityRole="header" locale={locale} size={20} weight="semibold">
          {t(locale, 'noJobsTitle')}
        </AppText>
        <AppText
          locale={locale}
          size={16}
          tone="secondary"
          style={{ marginTop: space.xs, maxWidth: 560 }}
        >
          {t(locale, 'noJobsBody')}
        </AppText>
        <View style={{ marginTop: space.lg }}>
          <ActionButton locale={locale} label={t(locale, 'createLeadAction')} onPress={onNewLead} />
        </View>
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
          <AppText
            locale={locale}
            size={12}
            tone="tertiary"
            style={{ flexShrink: 1, maxWidth: 560 }}
          >
            {t(locale, 'localOnlyJobNote')}
          </AppText>
        </View>
      </ScrollView>
    );
  }

  const current = jobs[0]!;
  const currentIndex = stageIndex(current.job.stage);
  const currentStage = stageLabel(locale, currentIndex);
  const currentProgress = stageProgress(locale, currentIndex + 1, 8);
  const needsAction = jobs.filter(item => item.job.stage === 'lead');
  const inProgress = jobs.filter(item => item.job.stage !== 'lead');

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
      <AppText accessibilityRole="header" locale={locale} size={20} weight="semibold">
        {t(locale, 'nextAction')}
      </AppText>

      <View
        style={{
          marginTop: space.sm,
          backgroundColor: color.surface1,
          borderWidth: 1,
          borderColor: color.borderSubtle,
          borderRadius: radii.md,
          padding: space.lg,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            columnGap: space.sm,
            rowGap: space.xxs,
          }}
        >
          <AppText locale={locale} size={14} weight="medium" tabular latinOnly tone="secondary">
            {current.job.reference}
          </AppText>
          <AppText locale={locale} size={12} tone="tertiary">
            {currentProgress}
          </AppText>
        </View>

        <AppText locale={locale} size={22} weight="semibold" style={{ marginTop: space.xxs }}>
          {current.customerName}
        </AppText>
        <AppText locale={locale} size={14} tone="secondary" style={{ marginTop: space.xxs }}>
          {`${current.siteName} · ${currentStage}`}
        </AppText>

        <View style={{ marginTop: space.lg }}>
          <StageRule
            currentIndex={currentIndex}
            accessibilityLabel={`${currentStage} · ${currentProgress}`}
          />
        </View>

        <View style={{ marginTop: space.md }}>
          <AppText locale={locale} size={12} tone="tertiary">
            {t(locale, 'gateChecklist')}
          </AppText>
          <AppText
            locale={locale}
            size={15}
            weight="medium"
            style={{ marginTop: space.xxs, maxWidth: 520 }}
          >
            {gateSummary(locale, current.job)}
          </AppText>
        </View>

        <View style={{ marginTop: space.lg }}>
          <ActionButton
            locale={locale}
            label={t(locale, 'openJob')}
            onPress={() => onOpenJob(current.job.id)}
          />
        </View>
      </View>

      {needsAction.length > 0 ? (
        <View>
          <AppText
            accessibilityRole="header"
            locale={locale}
            size={18}
            weight="medium"
            style={{ marginTop: space['2xl'] }}
          >
            {t(locale, 'needsAttention')}
          </AppText>
          <View style={{ marginTop: space.xs }}>
            {needsAction.map(item => (
              <JobListRow
                key={item.job.id}
                locale={locale}
                job={item.job}
                customerName={item.customerName}
                siteName={item.siteName}
                onPress={() => onOpenJob(item.job.id)}
              />
            ))}
          </View>
        </View>
      ) : null}

      {inProgress.length > 0 ? (
        <View>
          <AppText
            accessibilityRole="header"
            locale={locale}
            size={18}
            weight="medium"
            style={{ marginTop: space['2xl'] }}
          >
            {t(locale, 'myWork')}
          </AppText>
          <View style={{ marginTop: space.xs }}>
            {inProgress.map(item => (
              <JobListRow
                key={item.job.id}
                locale={locale}
                job={item.job}
                customerName={item.customerName}
                siteName={item.siteName}
                onPress={() => onOpenJob(item.job.id)}
              />
            ))}
          </View>
        </View>
      ) : null}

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
