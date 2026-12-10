import * as Crypto from 'expo-crypto';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createJobStore } from '../data';
import {
  advanceLeadToSurvey,
  createLead as createLeadRecord,
  loadJobDetail,
  type AdvanceResult,
  type ServiceContext,
} from '../data/jobService';
import type { JobStore } from '../data/store';
import type { Job, JobDetail, LeadFormValues } from '../domain/job';

export interface JobListItem {
  job: Job;
  customerName: string;
  siteName: string;
}

export type JobsLoadState = 'loading' | 'ready' | 'error';

interface JobContextValue {
  state: JobsLoadState;
  jobs: JobListItem[];
  refresh: () => Promise<void>;
  createLead: (input: LeadFormValues) => Promise<Job>;
  advanceToSurvey: (jobId: string) => Promise<AdvanceResult>;
  loadDetail: (jobId: string) => Promise<JobDetail | null>;
}

const JobContext = createContext<JobContextValue | null>(null);

const serviceContext: ServiceContext = {
  newId: () => Crypto.randomUUID(),
};

async function loadList(store: JobStore): Promise<JobListItem[]> {
  const jobs = await store.listJobs();
  const items = await Promise.all(
    jobs.map(async job => {
      const [customer, site] = await Promise.all([
        store.getCustomer(job.customerId),
        store.getSite(job.siteId),
      ]);
      return {
        job,
        customerName: customer?.name ?? '',
        siteName: site?.name ?? '',
      };
    })
  );
  return items.filter(item => item.customerName && item.siteName);
}

export function JobProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<JobStore | null>(null);
  const initRef = useRef<Promise<JobStore> | null>(null);
  const [state, setState] = useState<JobsLoadState>('loading');
  const [jobs, setJobs] = useState<JobListItem[]>([]);

  const getStore = useCallback(async (): Promise<JobStore> => {
    if (storeRef.current) return storeRef.current;
    if (!initRef.current) {
      initRef.current = (async () => {
        const store = createJobStore();
        await store.initialize();
        storeRef.current = store;
        return store;
      })();
    }
    try {
      return await initRef.current;
    } catch (error) {
      initRef.current = null;
      throw error;
    }
  }, []);

  const refresh = useCallback(async () => {
    setState(current => (current === 'error' ? 'loading' : current));
    try {
      const store = await getStore();
      const items = await loadList(store);
      setJobs(items);
      setState('ready');
    } catch {
      setState('error');
    }
  }, [getStore]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const store = await getStore();
        const items = await loadList(store);
        if (!active) return;
        setJobs(items);
        setState('ready');
      } catch {
        if (!active) return;
        setState('error');
      }
    })();
    return () => {
      active = false;
    };
  }, [getStore]);

  const createLead = useCallback(
    async (input: LeadFormValues) => {
      const store = await getStore();
      const job = await createLeadRecord(store, input, serviceContext);
      await refresh();
      return job;
    },
    [getStore, refresh]
  );

  const advanceToSurvey = useCallback(
    async (jobId: string) => {
      const store = await getStore();
      const result = await advanceLeadToSurvey(store, jobId, serviceContext);
      if (result.ok) await refresh();
      return result;
    },
    [getStore, refresh]
  );

  const loadDetail = useCallback(
    async (jobId: string) => {
      const store = await getStore();
      return loadJobDetail(store, jobId);
    },
    [getStore]
  );

  const value = useMemo<JobContextValue>(
    () => ({ state, jobs, refresh, createLead, advanceToSurvey, loadDetail }),
    [state, jobs, refresh, createLead, advanceToSurvey, loadDetail]
  );

  return <JobContext.Provider value={value}>{children}</JobContext.Provider>;
}

export function useJobs(): JobContextValue {
  const value = useContext(JobContext);
  if (!value) throw new Error('useJobs must be used inside JobProvider');
  return value;
}
