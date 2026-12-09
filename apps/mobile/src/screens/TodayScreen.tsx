import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { JobRow } from '../components/JobRow';
import { LocaleSwitch } from '../components/LocaleSwitch';
import { SignatureRule } from '../components/SignatureRule';
import { StageRule } from '../components/StageRule';
import { StatusDot } from '../components/StatusDot';
import {
  sampleJobs,
  sampleLastSyncAt,
  sampleTodayAt,
  sampleVisits,
  type VisitSummary,
} from '../data/sample';
import { stageLabel, stageProgress, t, type Locale } from '../i18n';
import { radii, space, useTheme } from '../theme';
import { formatLongDate, formatTime } from '../utils/format';

export type TodayVariant = 'sample' | 'empty';

export function TodayScreen({
  locale,
  onLocaleChange,
  variant = 'sample',
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  variant?: TodayVariant;
}) {
  const { color } = useTheme();
  const [notice, setNotice] = useState(false);
  const currentJob = sampleJobs[0]!;
  const remainingJobs = sampleJobs.slice(1);
  const showPreviewNotice = () => setNotice(true);

  const currentStage = stageLabel(locale, currentJob.stageIndex);
  const currentProgress = stageProgress(locale, currentJob.stageIndex + 1, 8);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top', 'bottom']}>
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
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            columnGap: space.sm,
            rowGap: space.sm,
          }}
        >
          <View style={{ flexGrow: 1, flexShrink: 1, minWidth: 160 }}>
            <AppText locale={locale} size={12} tone="tertiary">
              {t(locale, 'appName')}
            </AppText>
            <AppText
              accessibilityRole="header"
              locale={locale}
              size={28}
              weight="semibold"
              style={{ marginTop: space.xxs }}
            >
              {formatLongDate(locale, sampleTodayAt)}
            </AppText>
          </View>
          <LocaleSwitch locale={locale} onChange={onLocaleChange} />
        </View>

        <View
          style={{
            marginTop: space.sm,
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            columnGap: space.xs,
            rowGap: space.xxs,
          }}
        >
          <StatusDot tone="pending" />
          <AppText locale={locale} size={14} tone="secondary">
            {`${t(locale, 'onDevice')} · ${t(locale, 'waitingToSync')}`}
          </AppText>
          <AppText locale={locale} size={12} tone="tertiary" tabular latinOnly>
            {`${t(locale, 'lastSync')} ${formatTime(locale, sampleLastSyncAt)}`}
          </AppText>
        </View>

        <SignatureRule offset={space.lg} />

        {variant === 'empty' ? (
          <View>
            <AppText
              accessibilityRole="header"
              locale={locale}
              size={20}
              weight="semibold"
              style={{ marginTop: space.xl }}
            >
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
              <ActionButton
                locale={locale}
                label={t(locale, 'createLead')}
                onPress={showPreviewNotice}
              />
            </View>
            {notice ? (
              <AppText
                locale={locale}
                size={12}
                tone="tertiary"
                style={{ marginTop: space.sm, maxWidth: 560 }}
              >
                {t(locale, 'previewNotice')}
              </AppText>
            ) : null}
          </View>
        ) : (
          <View>
            <View
              style={{
                marginTop: space.xl,
                marginBottom: space.sm,
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                columnGap: space.sm,
                rowGap: space.xxs,
              }}
            >
              <AppText accessibilityRole="header" locale={locale} size={20} weight="medium">
                {t(locale, 'next')}
              </AppText>
              <AppText locale={locale} size={12} tone="tertiary">
                {t(locale, 'sampleData')}
              </AppText>
            </View>

            <View
              style={{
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
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  columnGap: space.sm,
                  rowGap: space.xxs,
                }}
              >
                <AppText
                  locale={locale}
                  size={14}
                  weight="medium"
                  tabular
                  latinOnly
                  tone="secondary"
                >
                  {currentJob.number}
                </AppText>
                <AppText locale={locale} size={12} tone="tertiary">
                  {currentProgress}
                </AppText>
              </View>

              <AppText locale={locale} size={22} weight="semibold" style={{ marginTop: space.xxs }}>
                {t(locale, currentJob.titleKey)}
              </AppText>
              <AppText locale={locale} size={14} tone="secondary" style={{ marginTop: space.xxs }}>
                {`${t(locale, currentJob.placeKey)} · ${t(locale, 'scope')}`}
              </AppText>

              <View style={{ marginTop: space.lg }}>
                <StageRule
                  currentIndex={currentJob.stageIndex}
                  accessibilityLabel={`${currentStage} · ${currentProgress}`}
                />
              </View>

              <View style={{ marginTop: space.md }}>
                <AppText locale={locale} size={12} tone="tertiary">
                  {t(locale, 'gateLabel')}
                </AppText>
                <AppText
                  locale={locale}
                  size={16}
                  weight="medium"
                  style={{ marginTop: space.xxs, maxWidth: 480 }}
                >
                  {t(locale, 'gateValue')}
                </AppText>
              </View>

              <View style={{ marginTop: space.lg, gap: space.xs }}>
                <ActionButton
                  locale={locale}
                  label={t(locale, 'continueSurvey')}
                  onPress={showPreviewNotice}
                />
                <ActionButton
                  locale={locale}
                  label={t(locale, 'scanEquipment')}
                  variant="secondary"
                  onPress={showPreviewNotice}
                />
              </View>

              {notice ? (
                <AppText
                  locale={locale}
                  size={12}
                  tone="tertiary"
                  style={{ marginTop: space.sm, maxWidth: 480 }}
                >
                  {t(locale, 'previewNotice')}
                </AppText>
              ) : null}
            </View>

            <AppText
              accessibilityRole="header"
              locale={locale}
              size={20}
              weight="medium"
              style={{ marginTop: space['2xl'] }}
            >
              {t(locale, 'dueToday')}
            </AppText>

            <View style={{ marginTop: space.xs }}>
              {sampleVisits.map(visit => (
                <VisitRow key={visit.startsAt} locale={locale} visit={visit} />
              ))}
            </View>

            <AppText
              accessibilityRole="header"
              locale={locale}
              size={20}
              weight="medium"
              style={{ marginTop: space['2xl'] }}
            >
              {t(locale, 'jobs')}
            </AppText>

            <View style={{ marginTop: space.xs }}>
              {remainingJobs.map(job => (
                <JobRow key={job.number} job={job} locale={locale} onPress={showPreviewNotice} />
              ))}
            </View>

            <AppText
              locale={locale}
              size={12}
              tone="tertiary"
              style={{ marginTop: space.sm, maxWidth: 560 }}
            >
              {t(locale, 'sampleNote')}
            </AppText>
          </View>
        )}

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
            {t(locale, 'offlineNote')}
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function VisitRow({ locale, visit }: { locale: Locale; visit: VisitSummary }) {
  const { color } = useTheme();
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: color.borderSubtle,
        paddingVertical: space.md,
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
        <AppText locale={locale} size={14} tone="secondary" tabular latinOnly>
          {formatTime(locale, visit.startsAt)}
        </AppText>
        <AppText locale={locale} size={16} weight="medium" style={{ flexShrink: 1 }}>
          {t(locale, visit.titleKey)}
        </AppText>
      </View>
      <AppText locale={locale} size={12} tone="tertiary" style={{ marginTop: space.xxs }}>
        {t(locale, visit.placeKey)}
      </AppText>
    </View>
  );
}
