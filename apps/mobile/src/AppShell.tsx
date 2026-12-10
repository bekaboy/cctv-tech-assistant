import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { BackHandler, Platform, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from './components/AppHeader';
import { AppText } from './components/AppText';
import { AppTabBar, type TabKey } from './components/TabBar';
import { t, type Locale } from './i18n';
import { EquipmentScreen } from './screens/EquipmentScreen';
import { JobDetailScreen } from './screens/JobDetailScreen';
import { JobsListScreen } from './screens/JobsListScreen';
import { MoreScreen } from './screens/MoreScreen';
import { NewLeadScreen } from './screens/NewLeadScreen';
import { TodayHomeScreen } from './screens/TodayHomeScreen';
import { ToolsScreen } from './screens/ToolsScreen';
import { useJobs } from './state/JobProvider';
import { space, useTheme } from './theme';

type JobsRoute = { name: 'list' } | { name: 'detail'; jobId: string } | { name: 'new' };

export function AppShell({
  locale,
  onLocaleChange,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  const { color } = useTheme();
  const { state, jobs, refresh } = useJobs();
  const [tab, setTab] = useState<TabKey>('today');
  const [jobsRoute, setJobsRoute] = useState<JobsRoute>({ name: 'list' });

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab === 'jobs' && jobsRoute.name !== 'list') {
        setJobsRoute({ name: 'list' });
        return true;
      }
      if (tab !== 'today') {
        setTab('today');
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [tab, jobsRoute]);

  const openJob = (jobId: string) => {
    setJobsRoute({ name: 'detail', jobId });
    setTab('jobs');
  };

  const newLead = () => {
    setJobsRoute({ name: 'new' });
    setTab('jobs');
  };

  const currentJob = useMemo(() => {
    if (jobsRoute.name !== 'detail') return null;
    return jobs.find(item => item.job.id === jobsRoute.jobId) ?? null;
  }, [jobs, jobsRoute]);

  const title = (() => {
    if (tab === 'today') return t(locale, 'todayTitle');
    if (tab === 'jobs') {
      if (jobsRoute.name === 'new') return t(locale, 'newLeadTitle');
      if (jobsRoute.name === 'detail') return currentJob?.customerName ?? t(locale, 'jobs');
      return t(locale, 'jobs');
    }
    if (tab === 'equipment') return t(locale, 'equipmentTitle');
    if (tab === 'tools') return t(locale, 'toolsTitle');
    return t(locale, 'moreTitle');
  })();

  const showJobsBack = tab === 'jobs' && jobsRoute.name !== 'list';

  let content: ReactNode;
  if (tab === 'today') {
    content = (
      <TodayHomeScreen
        locale={locale}
        state={state}
        jobs={jobs}
        onOpenJob={openJob}
        onNewLead={newLead}
        onRetry={() => void refresh()}
      />
    );
  } else if (tab === 'jobs') {
    if (jobsRoute.name === 'new') {
      content = (
        <NewLeadScreen
          locale={locale}
          onCreated={jobId => setJobsRoute({ name: 'detail', jobId })}
        />
      );
    } else if (jobsRoute.name === 'detail') {
      content = <JobDetailScreen locale={locale} jobId={jobsRoute.jobId} />;
    } else {
      content = (
        <JobsListScreen
          locale={locale}
          state={state}
          jobs={jobs}
          onOpenJob={openJob}
          onNewLead={newLead}
          onRetry={() => void refresh()}
        />
      );
    }
  } else if (tab === 'equipment') {
    content = <EquipmentScreen locale={locale} />;
  } else if (tab === 'tools') {
    content = <ToolsScreen locale={locale} />;
  } else {
    content = <MoreScreen locale={locale} onLocaleChange={onLocaleChange} />;
  }

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: color.bg }}>
      <AppHeader
        locale={locale}
        title={title}
        jobReference={currentJob?.job.reference}
        onBack={showJobsBack ? () => setJobsRoute({ name: 'list' }) : undefined}
      />
      {Platform.OS === 'web' ? (
        <View style={{ paddingHorizontal: space.md, paddingTop: space.xs }}>
          <AppText locale={locale} size={12} tone="warning">
            {t(locale, 'webPreviewNote')}
          </AppText>
        </View>
      ) : null}
      <View style={{ flex: 1 }}>{content}</View>
      <AppTabBar locale={locale} active={tab} onChange={setTab} />
    </SafeAreaView>
  );
}
