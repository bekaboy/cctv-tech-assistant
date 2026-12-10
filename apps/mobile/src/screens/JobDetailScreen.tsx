import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { SignatureRule } from '../components/SignatureRule';
import { StageRule } from '../components/StageRule';
import { StatusDot } from '../components/StatusDot';
import { evaluateGate, stageIndex, type JobDetail } from '../domain/job';
import { stageLabel, stageProgress, t, type Locale } from '../i18n';
import { useJobs } from '../state/JobProvider';
import { radii, space, useTheme } from '../theme';
import { formatShortDate, formatTime } from '../utils/format';
import { gateItemLabel, jobTypeLabel } from '../utils/jobLabels';

function DetailRow({ locale, label, value }: { locale: Locale; label: string; value: string }) {
  const { color } = useTheme();
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: color.borderSubtle,
        paddingVertical: space.sm,
      }}
    >
      <AppText locale={locale} size={12} tone="tertiary">
        {label}
      </AppText>
      <AppText locale={locale} size={16} weight="medium" style={{ marginTop: 2 }}>
        {value}
      </AppText>
    </View>
  );
}

export function JobDetailScreen({ locale, jobId }: { locale: Locale; jobId: string }) {
  const { state: storeState, loadDetail, advanceToSurvey } = useJobs();
  const [detail, setDetail] = useState<JobDetail | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [advancing, setAdvancing] = useState(false);
  const [advanceError, setAdvanceError] = useState(false);
  const { color } = useTheme();

  const reload = useCallback(async () => {
    const next = await loadDetail(jobId);
    setDetail(next);
    setLoadState(next ? 'ready' : 'missing');
  }, [jobId, loadDetail]);

  useEffect(() => {
    if (storeState === 'ready') void reload();
  }, [storeState, reload]);

  const advance = useCallback(async () => {
    setAdvancing(true);
    setAdvanceError(false);
    try {
      const result = await advanceToSurvey(jobId);
      if (result.ok) {
        await reload();
      } else {
        setAdvanceError(true);
      }
    } catch {
      setAdvanceError(true);
    } finally {
      setAdvancing(false);
    }
  }, [advanceToSurvey, jobId, reload]);

  if (storeState === 'error') {
    return (
      <View style={{ padding: space.md }}>
        <AppText locale={locale} size={18} weight="medium">
          {t(locale, 'loadFailed')}
        </AppText>
      </View>
    );
  }

  if (loadState === 'loading') {
    return (
      <View style={{ padding: space.md }}>
        <AppText locale={locale} size={16} tone="secondary">
          {t(locale, 'loading')}
        </AppText>
      </View>
    );
  }

  if (loadState === 'missing' || !detail) {
    return (
      <View style={{ padding: space.md }}>
        <AppText locale={locale} size={18} weight="medium">
          {t(locale, 'jobMissing')}
        </AppText>
      </View>
    );
  }

  const { job, customer, site, stageEvents } = detail;
  const index = stageIndex(job.stage);
  const stage = stageLabel(locale, index);
  const progress = stageProgress(locale, index + 1, 8);
  const gate = evaluateGate(job.stage, job);
  const missing = gate.items.filter(item => !item.complete);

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
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          columnGap: space.sm,
          rowGap: space.xxs,
        }}
      >
        <AppText accessibilityRole="header" locale={locale} size={20} weight="semibold">
          {customer.name}
        </AppText>
        <AppText locale={locale} size={13} tone="tertiary">
          {jobTypeLabel(locale, job.jobType)}
        </AppText>
      </View>
      <AppText locale={locale} size={14} tone="secondary" style={{ marginTop: space.xxs }}>
        {`${site.name} · ${stage} · ${progress}`}
      </AppText>

      <View style={{ marginTop: space.md }}>
        <StageRule currentIndex={index} accessibilityLabel={`${stage} · ${progress}`} />
      </View>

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

      <SignatureRule offset={space.lg} />

      <View style={{ marginTop: space.sm }}>
        <DetailRow locale={locale} label={t(locale, 'customer')} value={customer.name} />
        {customer.phone ? (
          <DetailRow locale={locale} label={t(locale, 'customerPhone')} value={customer.phone} />
        ) : null}
        <DetailRow locale={locale} label={t(locale, 'site')} value={site.name} />
        {site.address ? (
          <DetailRow locale={locale} label={t(locale, 'siteAddress')} value={site.address} />
        ) : null}
        <DetailRow locale={locale} label={t(locale, 'assigneeLabel')} value={job.assignee} />
        <DetailRow
          locale={locale}
          label={t(locale, 'created')}
          value={`${formatShortDate(locale, job.createdAt)} ${formatTime(locale, job.createdAt)}`}
        />
      </View>

      <AppText
        accessibilityRole="header"
        locale={locale}
        size={18}
        weight="medium"
        style={{ marginTop: space['2xl'] }}
      >
        {t(locale, 'gateChecklist')}
      </AppText>

      {gate.items.length > 0 ? (
        <View style={{ marginTop: space.xs }}>
          {gate.items.map(item => (
            <View
              key={item.key}
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                columnGap: space.sm,
                rowGap: space.xxs,
                borderBottomWidth: 1,
                borderBottomColor: color.borderSubtle,
                paddingVertical: space.sm,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  columnGap: space.xs,
                  flexShrink: 1,
                }}
              >
                <StatusDot tone={item.complete ? 'brand' : 'pending'} />
                <AppText locale={locale} size={15} style={{ flexShrink: 1 }}>
                  {gateItemLabel(locale, item.key)}
                </AppText>
              </View>
              <AppText
                locale={locale}
                size={13}
                weight="medium"
                tone={item.complete ? 'secondary' : 'warning'}
              >
                {item.complete ? t(locale, 'statusComplete') : t(locale, 'gateMissing')}
              </AppText>
            </View>
          ))}
        </View>
      ) : (
        <AppText locale={locale} size={15} tone="secondary" style={{ marginTop: space.xs }}>
          {t(locale, 'gateLockedLaterBody')}
        </AppText>
      )}

      <View style={{ marginTop: space.lg }}>
        {job.stage === 'lead' ? (
          gate.canAdvance ? (
            <View>
              <ActionButton
                locale={locale}
                label={advancing ? t(locale, 'moving') : t(locale, 'moveToSurvey')}
                disabled={advancing}
                onPress={() => void advance()}
              />
              {advanceError ? (
                <AppText
                  accessibilityLiveRegion="polite"
                  locale={locale}
                  size={13}
                  tone="danger"
                  style={{ marginTop: space.xs }}
                >
                  {t(locale, 'advanceFailed')}
                </AppText>
              ) : null}
            </View>
          ) : (
            <AppText locale={locale} size={14} tone="warning">
              {`${t(locale, 'gateMissing')}: ${missing
                .map(item => gateItemLabel(locale, item.key))
                .join(', ')}`}
            </AppText>
          )
        ) : job.stage === 'survey' ? (
          <View
            style={{
              backgroundColor: color.surface1,
              borderWidth: 1,
              borderColor: color.borderSubtle,
              borderRadius: radii.md,
              padding: space.md,
            }}
          >
            <AppText locale={locale} size={16} weight="medium">
              {t(locale, 'gateLockedTitle')}
            </AppText>
            <AppText
              locale={locale}
              size={14}
              tone="secondary"
              style={{ marginTop: space.xxs, maxWidth: 560 }}
            >
              {t(locale, 'gateLockedBody')}
            </AppText>
          </View>
        ) : (
          <View
            style={{
              backgroundColor: color.surface1,
              borderWidth: 1,
              borderColor: color.borderSubtle,
              borderRadius: radii.md,
              padding: space.md,
            }}
          >
            <AppText locale={locale} size={16} weight="medium">
              {t(locale, 'gateLockedTitle')}
            </AppText>
            <AppText
              locale={locale}
              size={14}
              tone="secondary"
              style={{ marginTop: space.xxs, maxWidth: 560 }}
            >
              {t(locale, 'gateLockedLaterBody')}
            </AppText>
          </View>
        )}
      </View>

      <AppText
        accessibilityRole="header"
        locale={locale}
        size={18}
        weight="medium"
        style={{ marginTop: space['2xl'] }}
      >
        {t(locale, 'activity')}
      </AppText>

      <View style={{ marginTop: space.xs }}>
        <View
          style={{
            borderBottomWidth: 1,
            borderBottomColor: color.borderSubtle,
            paddingVertical: space.sm,
          }}
        >
          <AppText locale={locale} size={15} weight="medium">
            {t(locale, 'activityCreated')}
          </AppText>
          <AppText
            locale={locale}
            size={12}
            tone="tertiary"
            tabular
            latinOnly
            style={{ marginTop: 2 }}
          >
            {`${formatShortDate(locale, job.createdAt)} ${formatTime(locale, job.createdAt)}`}
          </AppText>
        </View>

        {stageEvents.map(event => (
          <View
            key={event.id}
            style={{
              borderBottomWidth: 1,
              borderBottomColor: color.borderSubtle,
              paddingVertical: space.sm,
            }}
          >
            <AppText locale={locale} size={15} weight="medium">
              {t(locale, 'activityStage')}
            </AppText>
            <AppText locale={locale} size={13} tone="secondary" style={{ marginTop: 2 }}>
              {`${stageLabel(locale, stageIndex(event.fromStage))} → ${stageLabel(
                locale,
                stageIndex(event.toStage)
              )}`}
            </AppText>
            <AppText
              locale={locale}
              size={12}
              tone="tertiary"
              tabular
              latinOnly
              style={{ marginTop: 2 }}
            >
              {`${formatShortDate(locale, event.createdAt)} ${formatTime(locale, event.createdAt)}`}
            </AppText>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
