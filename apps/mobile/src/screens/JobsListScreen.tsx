import { useMemo, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { JobListRow } from '../components/JobListRow';
import { jobsOnDevice, t, type Locale } from '../i18n';
import type { JobListItem, JobsLoadState } from '../state/JobProvider';
import { radii, space, useTheme, useType } from '../theme';

export function JobsListScreen({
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
  const type = useType(locale);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return jobs;
    return jobs.filter(item => {
      const haystack = `${item.job.reference} ${item.customerName} ${item.siteName}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [jobs, query]);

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

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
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
          alignItems: 'center',
          justifyContent: 'space-between',
          columnGap: space.sm,
          rowGap: space.xs,
        }}
      >
        <AppText locale={locale} size={14} tone="secondary">
          {jobsOnDevice(locale, jobs.length)}
        </AppText>
        <ActionButton locale={locale} label={t(locale, 'newLead')} onPress={onNewLead} />
      </View>

      <View style={{ marginTop: space.lg }}>
        <TextInput
          accessibilityLabel={t(locale, 'jobsSearchLabel')}
          value={query}
          onChangeText={setQuery}
          placeholder={t(locale, 'jobsSearchPlaceholder')}
          placeholderTextColor={color.text3}
          autoCapitalize="none"
          selectionColor={color.brand}
          style={[
            type(16),
            {
              minHeight: 48,
              paddingHorizontal: space.sm,
              paddingVertical: space.xs,
              color: color.text1,
              backgroundColor: color.surface1,
              borderWidth: 1,
              borderColor: color.borderControl,
              borderRadius: radii.sm,
            },
          ]}
        />
      </View>

      {jobs.length === 0 ? (
        <View style={{ marginTop: space.xl }}>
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
          <View style={{ marginTop: space.lg, maxWidth: 320 }}>
            <ActionButton
              locale={locale}
              label={t(locale, 'createLeadAction')}
              onPress={onNewLead}
            />
          </View>
        </View>
      ) : filtered.length === 0 ? (
        <AppText locale={locale} size={16} tone="secondary" style={{ marginTop: space.xl }}>
          {t(locale, 'jobsEmptySearch')}
        </AppText>
      ) : (
        <View style={{ marginTop: space.sm }}>
          {filtered.map(item => (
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
      )}
    </ScrollView>
  );
}
