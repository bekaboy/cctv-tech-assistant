import type { JobStage } from '@cctv/shared-types';
import type { AuditEvent, Customer, Job, OutboxEntry, Site, StageEvent } from '../domain/job';

export interface NewLeadBundle {
  /** Null when an existing customer matched. */
  customer: Customer | null;
  /** Null when an existing site matched. */
  site: Site | null;
  job: Job;
  audit: AuditEvent;
  outbox: OutboxEntry;
}

export interface TransitionBundle {
  jobId: string;
  fromStage: JobStage;
  toStage: JobStage;
  updatedAt: string;
  stageEvent: StageEvent;
  audit: AuditEvent;
  outbox: OutboxEntry;
}

/**
 * Persistence boundary for the job file. The native implementation is
 * SQLite; the web implementation is session memory because Expo SDK 50
 * SQLite has no WebSQL fallback in current browsers. Both implementations
 * must keep writes atomic for the guarded operations below.
 */
export interface JobStore {
  initialize(): Promise<void>;
  nextReference(): Promise<string>;
  findCustomer(name: string, phone: string | null): Promise<Customer | null>;
  findSite(customerId: string, name: string): Promise<Site | null>;
  insertLead(bundle: NewLeadBundle): Promise<void>;
  listJobs(): Promise<Job[]>;
  getJob(id: string): Promise<Job | null>;
  getCustomer(id: string): Promise<Customer | null>;
  getSite(id: string): Promise<Site | null>;
  listStageEvents(jobId: string): Promise<StageEvent[]>;
  listOutbox(jobId: string): Promise<OutboxEntry[]>;
  /** Returns false when the expected current stage no longer matches. */
  transitionStage(bundle: TransitionBundle): Promise<boolean>;
}
