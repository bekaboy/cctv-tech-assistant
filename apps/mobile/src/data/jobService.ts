import type { JobStage } from '@cctv/shared-types';
import {
  evaluateGate,
  LeadInputSchema,
  type AuditEvent,
  type Customer,
  type GateResult,
  type Job,
  type JobDetail,
  type OutboxEntry,
  type Site,
  type StageEvent,
} from '../domain/job';
import type { JobStore, NewLeadBundle, TransitionBundle } from './store';

export interface ServiceContext {
  now?: () => string;
  newId?: () => string;
}

let fallbackCounter = 0;

/**
 * Fallback identifier for tests and any call without an injected generator.
 * The app provider injects `expo-crypto` UUIDs; this fallback is only a
 * stable local string, not a cryptographic identifier.
 */
function fallbackId(): string {
  fallbackCounter += 1;
  return `local-${Date.now().toString(36)}-${fallbackCounter.toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function id(context: ServiceContext): string {
  return context.newId ? context.newId() : fallbackId();
}

function now(context: ServiceContext): string {
  return context.now ? context.now() : new Date().toISOString();
}

function jobPayload(job: Job): string {
  return JSON.stringify({
    schemaVersion: 1,
    id: job.id,
    reference: job.reference,
    customerId: job.customerId,
    siteId: job.siteId,
    jobType: job.jobType,
    assignee: job.assignee,
    stage: job.stage,
    consentAt: job.consentAt,
    updatedAt: job.updatedAt,
  });
}

function outboxEntry(job: Job, createdAt: string, entryId: string): OutboxEntry {
  return {
    id: entryId,
    entityType: 'job',
    entityId: job.id,
    operation: 'upsert',
    baseVersion: 1,
    payloadJson: jobPayload(job),
    dependencyId: null,
    attemptCount: 0,
    lastError: null,
    state: 'queued',
    createdAt,
  };
}

export async function createLead(
  store: JobStore,
  raw: unknown,
  context: ServiceContext = {}
): Promise<Job> {
  const input = LeadInputSchema.parse(raw);
  const createdAt = now(context);
  const phone = input.customerPhone.trim() ? input.customerPhone.trim() : null;

  let customer = await store.findCustomer(input.customerName, phone);
  let customerRecord: Customer | null = null;
  if (!customer) {
    customerRecord = {
      id: id(context),
      name: input.customerName,
      phone,
      createdAt,
    };
    customer = customerRecord;
  }

  let site = await store.findSite(customer.id, input.siteName);
  let siteRecord: Site | null = null;
  if (!site) {
    siteRecord = {
      id: id(context),
      customerId: customer.id,
      name: input.siteName,
      address: input.siteAddress.trim() ? input.siteAddress.trim() : null,
      createdAt,
    };
    site = siteRecord;
  }

  const reference = await store.nextReference();
  const job: Job = {
    id: id(context),
    reference,
    customerId: customer.id,
    siteId: site.id,
    jobType: input.jobType,
    assignee: input.assignee,
    stage: 'lead',
    consentAt: createdAt,
    syncState: 'local_only',
    createdAt,
    updatedAt: createdAt,
  };

  const audit: AuditEvent = {
    id: id(context),
    entityType: 'job',
    entityId: job.id,
    eventType: 'job.created',
    actor: input.assignee,
    payloadJson: JSON.stringify({
      reference,
      jobType: input.jobType,
      scopeNote: input.scopeNote ? input.scopeNote : null,
    }),
    createdAt,
  };

  const bundle: NewLeadBundle = {
    customer: customerRecord,
    site: siteRecord,
    job,
    audit,
    outbox: outboxEntry(job, createdAt, id(context)),
  };

  await store.insertLead(bundle);
  return job;
}

export type AdvanceResult =
  | { ok: true; job: Job }
  | {
      ok: false;
      reason: 'not_found' | 'wrong_stage' | 'gate_blocked' | 'conflict';
      gate?: GateResult;
    };

/**
 * Advance a lead to Survey after the Lead gate passes. This is the only
 * transition implemented; later stage gates are intentionally locked.
 */
export async function advanceLeadToSurvey(
  store: JobStore,
  jobId: string,
  context: ServiceContext = {}
): Promise<AdvanceResult> {
  const job = await store.getJob(jobId);
  if (!job) return { ok: false, reason: 'not_found' };
  if (job.stage !== 'lead') return { ok: false, reason: 'wrong_stage' };

  const gate = evaluateGate('lead', job);
  if (!gate.canAdvance || !gate.nextStage) {
    return { ok: false, reason: 'gate_blocked', gate };
  }

  const changedAt = now(context);
  const toStage: JobStage = gate.nextStage;
  const updatedJob: Job = { ...job, stage: toStage, updatedAt: changedAt };

  const stageEvent: StageEvent = {
    id: id(context),
    jobId: job.id,
    fromStage: 'lead',
    toStage,
    actor: job.assignee,
    role: 'technician',
    reason: null,
    createdAt: changedAt,
  };

  const audit: AuditEvent = {
    id: id(context),
    entityType: 'job',
    entityId: job.id,
    eventType: 'stage.transitioned',
    actor: job.assignee,
    payloadJson: JSON.stringify({ from: 'lead', to: toStage }),
    createdAt: changedAt,
  };

  const bundle: TransitionBundle = {
    jobId: job.id,
    fromStage: 'lead',
    toStage,
    updatedAt: changedAt,
    stageEvent,
    audit,
    outbox: outboxEntry(updatedJob, changedAt, id(context)),
  };

  const changed = await store.transitionStage(bundle);
  if (!changed) return { ok: false, reason: 'conflict' };
  return { ok: true, job: updatedJob };
}

export async function loadJobDetail(store: JobStore, jobId: string): Promise<JobDetail | null> {
  const job = await store.getJob(jobId);
  if (!job) return null;
  const customer = await store.getCustomer(job.customerId);
  const site = await store.getSite(job.siteId);
  if (!customer || !site) return null;

  const [stageEvents, outbox] = await Promise.all([
    store.listStageEvents(job.id),
    store.listOutbox(job.id),
  ]);

  return { job, customer, site, stageEvents, outbox };
}
