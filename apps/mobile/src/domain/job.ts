import { z } from 'zod';
import type { JobStage } from '@cctv/shared-types';

/**
 * Local-first job file for the pilot increment.
 *
 * This is deliberately narrower than the full Piece 5 job aggregate: it
 * captures a lead, reuses customer/site records, records an append-only
 * stage event, and evaluates the Lead gate. Survey capture, sync, auth, and
 * server confirmation do not exist yet.
 */

export const STAGE_ORDER: readonly JobStage[] = [
  'lead',
  'survey',
  'design',
  'quote',
  'install',
  'commission',
  'handover',
  'maintain',
];

export const JOB_TYPES = ['installation', 'survey', 'service', 'maintenance'] as const;
export type JobType = (typeof JOB_TYPES)[number];

export const SYNC_STATES = [
  'local_only',
  'pending_sync',
  'syncing',
  'synced',
  'failed',
  'conflict',
] as const;
export type SyncState = (typeof SYNC_STATES)[number];

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  createdAt: string;
}

export interface Site {
  id: string;
  customerId: string;
  name: string;
  address: string | null;
  createdAt: string;
}

export interface Job {
  id: string;
  reference: string;
  customerId: string;
  siteId: string;
  jobType: JobType;
  assignee: string;
  stage: JobStage;
  consentAt: string;
  syncState: SyncState;
  createdAt: string;
  updatedAt: string;
}

export interface StageEvent {
  id: string;
  jobId: string;
  fromStage: JobStage;
  toStage: JobStage;
  actor: string;
  role: 'technician' | 'owner' | 'admin';
  reason: string | null;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  entityType: 'job';
  entityId: string;
  eventType: 'job.created' | 'stage.transitioned';
  actor: string;
  payloadJson: string;
  createdAt: string;
}

/**
 * The outbox is durable but has no sender in this build. Entries stay queued
 * and are labelled local-only in the UI: no server acknowledgement exists.
 */
export interface OutboxEntry {
  id: string;
  entityType: 'job';
  entityId: string;
  operation: 'upsert';
  baseVersion: number;
  payloadJson: string;
  dependencyId: string | null;
  attemptCount: number;
  lastError: string | null;
  state: 'queued' | 'sending' | 'sent' | 'failed' | 'conflict';
  createdAt: string;
}

export interface JobDetail {
  job: Job;
  customer: Customer;
  site: Site;
  stageEvents: StageEvent[];
  outbox: OutboxEntry[];
}

export const LeadInputSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().max(40).optional().default(''),
  siteName: z.string().trim().min(2).max(120),
  siteAddress: z.string().trim().max(240).optional().default(''),
  jobType: z.enum(JOB_TYPES),
  assignee: z.string().trim().min(2).max(80),
  consent: z.literal(true),
  scopeNote: z.string().trim().max(1000).optional().default(''),
});

export type LeadInput = z.infer<typeof LeadInputSchema>;

export interface LeadFormValues {
  customerName: string;
  customerPhone: string;
  siteName: string;
  siteAddress: string;
  jobType: JobType;
  assignee: string;
  consent: boolean;
  scopeNote: string;
}

export function stageIndex(stage: JobStage): number {
  return STAGE_ORDER.indexOf(stage);
}

export function nextStage(stage: JobStage): JobStage | null {
  const index = STAGE_ORDER.indexOf(stage);
  return index >= 0 && index < STAGE_ORDER.length - 1 ? STAGE_ORDER[index + 1]! : null;
}

export type GateItemKey =
  | 'customer'
  | 'site'
  | 'consent'
  | 'assignee'
  | 'survey_template'
  | 'site_photo'
  | 'service_notes'
  | 'unknowns';

export interface GateItem {
  key: GateItemKey;
  complete: boolean;
}

export interface GateResult {
  stage: JobStage;
  nextStage: JobStage | null;
  items: GateItem[];
  implemented: boolean;
  canAdvance: boolean;
}

/**
 * Evaluate the gate that must pass before leaving the current stage.
 * Only the Lead gate is implemented in this increment; later gates return
 * their required evidence as incomplete so the UI can explain the lock.
 */
export function evaluateGate(
  stage: JobStage,
  job: Pick<Job, 'customerId' | 'siteId' | 'consentAt' | 'assignee'>
): GateResult {
  const next = nextStage(stage);

  if (stage === 'lead') {
    const items: GateItem[] = [
      { key: 'customer', complete: job.customerId.trim().length > 0 },
      { key: 'site', complete: job.siteId.trim().length > 0 },
      { key: 'consent', complete: job.consentAt.trim().length > 0 },
      { key: 'assignee', complete: job.assignee.trim().length > 0 },
    ];
    return {
      stage,
      nextStage: next,
      items,
      implemented: true,
      canAdvance: items.every(item => item.complete),
    };
  }

  if (stage === 'survey') {
    const items: GateItem[] = [
      { key: 'survey_template', complete: false },
      { key: 'site_photo', complete: false },
      { key: 'service_notes', complete: false },
      { key: 'unknowns', complete: false },
    ];
    return { stage, nextStage: next, items, implemented: false, canAdvance: false };
  }

  return { stage, nextStage: next, items: [], implemented: false, canAdvance: false };
}
