import { openDatabase, type SQLiteDatabase, type SQLTransactionAsync } from 'expo-sqlite';
import type { JobStage } from '@cctv/shared-types';
import type {
  AuditEvent,
  Customer,
  Job,
  JobType,
  OutboxEntry,
  Site,
  StageEvent,
  SyncState,
} from '../domain/job';
import type { JobStore, NewLeadBundle, TransitionBundle } from './store';

const DDL = [
  `CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sites (
    id TEXT PRIMARY KEY NOT NULL,
    customer_id TEXT NOT NULL,
    name TEXT NOT NULL,
    address TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  )`,
  `CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY NOT NULL,
    reference TEXT NOT NULL UNIQUE,
    customer_id TEXT NOT NULL,
    site_id TEXT NOT NULL,
    job_type TEXT NOT NULL,
    assignee TEXT NOT NULL,
    stage TEXT NOT NULL,
    consent_at TEXT NOT NULL,
    sync_state TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (site_id) REFERENCES sites(id)
  )`,
  `CREATE TABLE IF NOT EXISTS stage_events (
    id TEXT PRIMARY KEY NOT NULL,
    job_id TEXT NOT NULL,
    from_stage TEXT NOT NULL,
    to_stage TEXT NOT NULL,
    actor TEXT NOT NULL,
    role TEXT NOT NULL,
    reason TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (job_id) REFERENCES jobs(id)
  )`,
  `CREATE TABLE IF NOT EXISTS audit_events (
    id TEXT PRIMARY KEY NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    actor TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS outbox (
    id TEXT PRIMARY KEY NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    operation TEXT NOT NULL,
    base_version INTEGER NOT NULL,
    payload_json TEXT NOT NULL,
    dependency_id TEXT,
    attempt_count INTEGER NOT NULL,
    last_error TEXT,
    state TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS counters (
    name TEXT PRIMARY KEY NOT NULL,
    value INTEGER NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS idx_jobs_updated ON jobs(updated_at DESC)',
  'CREATE INDEX IF NOT EXISTS idx_stage_events_job ON stage_events(job_id, created_at DESC)',
  'CREATE INDEX IF NOT EXISTS idx_outbox_entity ON outbox(entity_id)',
];

interface CustomerRow {
  id: string;
  name: string;
  phone: string | null;
  created_at: string;
}

interface SiteRow {
  id: string;
  customer_id: string;
  name: string;
  address: string | null;
  created_at: string;
}

interface JobRow {
  id: string;
  reference: string;
  customer_id: string;
  site_id: string;
  job_type: string;
  assignee: string;
  stage: string;
  consent_at: string;
  sync_state: string;
  created_at: string;
  updated_at: string;
}

interface StageEventRow {
  id: string;
  job_id: string;
  from_stage: string;
  to_stage: string;
  actor: string;
  role: string;
  reason: string | null;
  created_at: string;
}

interface OutboxRow {
  id: string;
  entity_type: string;
  entity_id: string;
  operation: string;
  base_version: number;
  payload_json: string;
  dependency_id: string | null;
  attempt_count: number;
  last_error: string | null;
  state: string;
  created_at: string;
}

function toCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    createdAt: row.created_at,
  };
}

function toSite(row: SiteRow): Site {
  return {
    id: row.id,
    customerId: row.customer_id,
    name: row.name,
    address: row.address,
    createdAt: row.created_at,
  };
}

function toJob(row: JobRow): Job {
  return {
    id: row.id,
    reference: row.reference,
    customerId: row.customer_id,
    siteId: row.site_id,
    jobType: row.job_type as JobType,
    assignee: row.assignee,
    stage: row.stage as JobStage,
    consentAt: row.consent_at,
    syncState: row.sync_state as SyncState,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toStageEvent(row: StageEventRow): StageEvent {
  return {
    id: row.id,
    jobId: row.job_id,
    fromStage: row.from_stage as JobStage,
    toStage: row.to_stage as JobStage,
    actor: row.actor,
    role: row.role as StageEvent['role'],
    reason: row.reason,
    createdAt: row.created_at,
  };
}

function toOutbox(row: OutboxRow): OutboxEntry {
  return {
    id: row.id,
    entityType: 'job',
    entityId: row.entity_id,
    operation: 'upsert',
    baseVersion: row.base_version,
    payloadJson: row.payload_json,
    dependencyId: row.dependency_id,
    attemptCount: row.attempt_count,
    lastError: row.last_error,
    state: row.state as OutboxEntry['state'],
    createdAt: row.created_at,
  };
}

export class SqliteJobStore implements JobStore {
  private db: SQLiteDatabase | null = null;

  async initialize(): Promise<void> {
    if (this.db) return;
    const db = openDatabase('cctv.db');
    await db.execAsync([{ sql: 'PRAGMA journal_mode = WAL', args: [] }], false);
    await db.execAsync([{ sql: 'PRAGMA foreign_keys = ON', args: [] }], false);
    await db.execAsync(
      DDL.map(sql => ({ sql, args: [] })),
      false
    );
    this.db = db;
  }

  private database(): SQLiteDatabase {
    if (!this.db) throw new Error('Job store is not initialized');
    return this.db;
  }

  private async query<T>(sql: string, args: unknown[] = []): Promise<T[]> {
    const [result] = await this.database().execAsync([{ sql, args }], true);
    if (!result || 'error' in result) {
      throw result?.error ?? new Error('SQLite query failed');
    }
    return result.rows as T[];
  }

  async nextReference(): Promise<string> {
    const db = this.database();
    let reference = '';
    await db.transactionAsync(async tx => {
      const result = await tx.executeSqlAsync('SELECT value FROM counters WHERE name = ?', [
        'job_reference',
      ]);
      const current = result.rows.length > 0 ? Number(result.rows[0]?.value) : 1001;
      reference = `CCT-${current}`;
      await tx.executeSqlAsync(
        `INSERT INTO counters (name, value) VALUES (?, ?)
         ON CONFLICT(name) DO UPDATE SET value = excluded.value`,
        ['job_reference', current + 1]
      );
    });
    return reference;
  }

  async findCustomer(name: string, phone: string | null): Promise<Customer | null> {
    const rows = await this.query<CustomerRow>(
      `SELECT id, name, phone, created_at FROM customers
       WHERE lower(trim(name)) = lower(trim(?))
         AND COALESCE(NULLIF(trim(phone), ''), '') = COALESCE(NULLIF(trim(?), ''), '')
       LIMIT 1`,
      [name, phone ?? '']
    );
    return rows[0] ? toCustomer(rows[0]) : null;
  }

  async findSite(customerId: string, name: string): Promise<Site | null> {
    const rows = await this.query<SiteRow>(
      `SELECT id, customer_id, name, address, created_at FROM sites
       WHERE customer_id = ? AND lower(trim(name)) = lower(trim(?))
       LIMIT 1`,
      [customerId, name]
    );
    return rows[0] ? toSite(rows[0]) : null;
  }

  async insertLead(bundle: NewLeadBundle): Promise<void> {
    const db = this.database();
    await db.transactionAsync(async tx => {
      if (bundle.customer) {
        await tx.executeSqlAsync(
          'INSERT INTO customers (id, name, phone, created_at) VALUES (?, ?, ?, ?)',
          [
            bundle.customer.id,
            bundle.customer.name,
            bundle.customer.phone,
            bundle.customer.createdAt,
          ]
        );
      }
      if (bundle.site) {
        await tx.executeSqlAsync(
          'INSERT INTO sites (id, customer_id, name, address, created_at) VALUES (?, ?, ?, ?, ?)',
          [
            bundle.site.id,
            bundle.site.customerId,
            bundle.site.name,
            bundle.site.address,
            bundle.site.createdAt,
          ]
        );
      }
      await tx.executeSqlAsync(
        `INSERT INTO jobs
          (id, reference, customer_id, site_id, job_type, assignee, stage, consent_at, sync_state, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          bundle.job.id,
          bundle.job.reference,
          bundle.job.customerId,
          bundle.job.siteId,
          bundle.job.jobType,
          bundle.job.assignee,
          bundle.job.stage,
          bundle.job.consentAt,
          bundle.job.syncState,
          bundle.job.createdAt,
          bundle.job.updatedAt,
        ]
      );
      await tx.executeSqlAsync(
        `INSERT INTO audit_events
          (id, entity_type, entity_id, event_type, actor, payload_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          bundle.audit.id,
          bundle.audit.entityType,
          bundle.audit.entityId,
          bundle.audit.eventType,
          bundle.audit.actor,
          bundle.audit.payloadJson,
          bundle.audit.createdAt,
        ]
      );
      await this.insertOutbox(tx, bundle.outbox);
    });
  }

  async listJobs(): Promise<Job[]> {
    const rows = await this.query<JobRow>(
      `SELECT id, reference, customer_id, site_id, job_type, assignee, stage, consent_at, sync_state, created_at, updated_at
       FROM jobs ORDER BY updated_at DESC`
    );
    return rows.map(toJob);
  }

  async getJob(id: string): Promise<Job | null> {
    const rows = await this.query<JobRow>(
      `SELECT id, reference, customer_id, site_id, job_type, assignee, stage, consent_at, sync_state, created_at, updated_at
       FROM jobs WHERE id = ? LIMIT 1`,
      [id]
    );
    return rows[0] ? toJob(rows[0]) : null;
  }

  async getCustomer(id: string): Promise<Customer | null> {
    const rows = await this.query<CustomerRow>(
      'SELECT id, name, phone, created_at FROM customers WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] ? toCustomer(rows[0]) : null;
  }

  async getSite(id: string): Promise<Site | null> {
    const rows = await this.query<SiteRow>(
      'SELECT id, customer_id, name, address, created_at FROM sites WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] ? toSite(rows[0]) : null;
  }

  async listStageEvents(jobId: string): Promise<StageEvent[]> {
    const rows = await this.query<StageEventRow>(
      `SELECT id, job_id, from_stage, to_stage, actor, role, reason, created_at
       FROM stage_events WHERE job_id = ? ORDER BY created_at DESC`,
      [jobId]
    );
    return rows.map(toStageEvent);
  }

  async listOutbox(jobId: string): Promise<OutboxEntry[]> {
    const rows = await this.query<OutboxRow>(
      `SELECT id, entity_type, entity_id, operation, base_version, payload_json, dependency_id,
              attempt_count, last_error, state, created_at
       FROM outbox WHERE entity_id = ? ORDER BY created_at DESC`,
      [jobId]
    );
    return rows.map(toOutbox);
  }

  async transitionStage(bundle: TransitionBundle): Promise<boolean> {
    const db = this.database();
    let changed = false;
    await db.transactionAsync(async tx => {
      const result = await tx.executeSqlAsync(
        'UPDATE jobs SET stage = ?, updated_at = ? WHERE id = ? AND stage = ?',
        [bundle.toStage, bundle.updatedAt, bundle.jobId, bundle.fromStage]
      );
      if (result.rowsAffected !== 1) return;

      await tx.executeSqlAsync(
        `INSERT INTO stage_events
          (id, job_id, from_stage, to_stage, actor, role, reason, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          bundle.stageEvent.id,
          bundle.stageEvent.jobId,
          bundle.stageEvent.fromStage,
          bundle.stageEvent.toStage,
          bundle.stageEvent.actor,
          bundle.stageEvent.role,
          bundle.stageEvent.reason,
          bundle.stageEvent.createdAt,
        ]
      );
      await tx.executeSqlAsync(
        `INSERT INTO audit_events
          (id, entity_type, entity_id, event_type, actor, payload_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          bundle.audit.id,
          bundle.audit.entityType,
          bundle.audit.entityId,
          bundle.audit.eventType,
          bundle.audit.actor,
          bundle.audit.payloadJson,
          bundle.audit.createdAt,
        ]
      );
      await this.insertOutbox(tx, bundle.outbox);
      changed = true;
    });
    return changed;
  }

  private async insertOutbox(tx: SQLTransactionAsync, entry: OutboxEntry): Promise<void> {
    await tx.executeSqlAsync(
      `INSERT INTO outbox
        (id, entity_type, entity_id, operation, base_version, payload_json, dependency_id,
         attempt_count, last_error, state, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        entry.id,
        entry.entityType,
        entry.entityId,
        entry.operation,
        entry.baseVersion,
        entry.payloadJson,
        entry.dependencyId,
        entry.attemptCount,
        entry.lastError,
        entry.state,
        entry.createdAt,
      ]
    );
  }
}

export function createJobStore(): JobStore {
  return new SqliteJobStore();
}

// Keep the concrete import used by the native platform file explicit.
export type { AuditEvent };
