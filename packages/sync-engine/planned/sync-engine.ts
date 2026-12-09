import { openDatabaseSync, SQLiteDatabase } from 'expo-sqlite';
import { config } from '@cctv/config';
import { CryptoUtils } from '@cctv/auth-utils';
import {
  EntityType,
  OperationType,
  SyncStatus,
  IdempotencyKey,
  SyncOpId,
  DeviceId,
  OrganizationId,
} from '@cctv/shared-types';

export interface SyncOperation {
  id: SyncOpId;
  entityType: EntityType;
  entityId: string;
  operation: OperationType;
  payload: unknown;
  timestamp: number;
  idempotencyKey: IdempotencyKey;
  retries: number;
  status: SyncStatus;
  error?: string;
  organizationId: OrganizationId;
  deviceId: DeviceId;
}

export interface PullResult {
  entities: Record<EntityType, unknown[]>;
  cursor: string;
  hasMore: boolean;
}

export interface PushResult {
  synced: number;
  conflicts: Array<{
    opId: SyncOpId;
    serverVersion: unknown;
    localVersion: unknown;
  }>;
  failed: number;
}

export class SyncEngine {
  private db: SQLiteDatabase;
  private deviceId: DeviceId;
  private organizationId: OrganizationId;
  private isOnline: boolean = false;
  private syncInterval: ReturnType<typeof setInterval> | null = null;

  constructor(deviceId: DeviceId, organizationId: OrganizationId) {
    this.deviceId = deviceId;
    this.organizationId = organizationId;
    this.db = openDatabaseSync('cctv_sync.db');
    this.initSchema();
  }

  private initSchema(): void {
    this.db.execSync(`
      CREATE TABLE IF NOT EXISTS sync_operations (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        operation TEXT NOT NULL,
        payload TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        idempotency_key TEXT NOT NULL UNIQUE,
        retries INTEGER DEFAULT 0,
        status TEXT DEFAULT 'pending',
        error TEXT,
        organization_id TEXT NOT NULL,
        device_id TEXT NOT NULL,
        created_at INTEGER DEFAULT (strftime('%s','now') * 1000),
        updated_at INTEGER DEFAULT (strftime('%s','now') * 1000)
      );

      CREATE INDEX IF NOT EXISTS idx_sync_ops_status ON sync_operations(status);
      CREATE INDEX IF NOT EXISTS idx_sync_ops_entity ON sync_operations(entity_type, entity_id);
      CREATE INDEX IF NOT EXISTS idx_sync_ops_org_device ON sync_operations(organization_id, device_id);

      CREATE TABLE IF NOT EXISTS sync_cursor (
        entity_type TEXT PRIMARY KEY,
        cursor TEXT NOT NULL,
        updated_at INTEGER DEFAULT (strftime('%s','now') * 1000)
      );

      CREATE TABLE IF NOT EXISTS sync_conflicts (
        id TEXT PRIMARY KEY,
        op_id TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        local_payload TEXT NOT NULL,
        server_payload TEXT NOT NULL,
        resolution TEXT,
        resolved_at INTEGER,
        created_at INTEGER DEFAULT (strftime('%s','now') * 1000)
      );

      CREATE TABLE IF NOT EXISTS attachments_queue (
        id TEXT PRIMARY KEY,
        file_id TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        purpose TEXT NOT NULL,
        local_path TEXT NOT NULL,
        upload_url TEXT,
        status TEXT DEFAULT 'pending',
        progress REAL DEFAULT 0,
        error TEXT,
        created_at INTEGER DEFAULT (strftime('%s','now') * 1000),
        updated_at INTEGER DEFAULT (strftime('%s','now') * 1000)
      );
    `);
  }

  async enqueue(
    entityType: EntityType,
    entityId: string,
    operation: OperationType,
    payload: unknown
  ): Promise<SyncOpId> {
    const idempotencyKey = CryptoUtils.generateIdempotencyKey() as IdempotencyKey;
    const opId = `sync_${CryptoUtils.generateRandomString(16)}_${Date.now()}` as SyncOpId;

    this.db.runSync(
      `INSERT INTO sync_operations (id, entity_type, entity_id, operation, payload, timestamp, idempotency_key, organization_id, device_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        opId,
        entityType,
        entityId,
        operation,
        JSON.stringify(payload),
        Date.now(),
        idempotencyKey,
        this.organizationId,
        this.deviceId,
      ]
    );

    if (this.isOnline) {
      this.processQueue();
    }

    return opId;
  }

  async processQueue(): Promise<PushResult> {
    if (!this.isOnline) return { synced: 0, conflicts: [], failed: 0 };

    const pending = this.db.getAllSync<SyncOperation>(
      `SELECT * FROM sync_operations
       WHERE status IN ('pending', 'failed') AND retries < 3
       ORDER BY timestamp ASC
       LIMIT 50`
    );

    let synced = 0;
    const conflicts: PushResult['conflicts'] = [];
    let failed = 0;

    for (const op of pending) {
      try {
        const result = await this.pushOperation(op);
        if (result.conflict) {
          conflicts.push({
            opId: op.id,
            serverVersion: result.serverVersion,
            localVersion: op.payload,
          });
          await this.recordConflict(op, result.serverVersion);
        } else {
          await this.markSynced(op.id);
          synced++;
        }
      } catch (error) {
        await this.markFailed(op.id, error instanceof Error ? error.message : 'Unknown error');
        failed++;
      }
    }

    return { synced, conflicts, failed };
  }

  private async pushOperation(
    op: SyncOperation
  ): Promise<{ conflict: boolean; serverVersion?: unknown }> {
    // This would call the API client to push the operation
    // For now, return no conflict as placeholder
    return { conflict: false };
  }

  private async markSynced(opId: SyncOpId): Promise<void> {
    this.db.runSync(
      `UPDATE sync_operations SET status = 'completed', updated_at = ? WHERE id = ?`,
      [Date.now(), opId]
    );
  }

  private async markFailed(opId: SyncOpId, error: string): Promise<void> {
    this.db.runSync(
      `UPDATE sync_operations SET status = 'failed', error = ?, retries = retries + 1, updated_at = ? WHERE id = ?`,
      [error, Date.now(), opId]
    );
  }

  private async recordConflict(op: SyncOperation, serverVersion: unknown): Promise<void> {
    const conflictId = `conflict_${CryptoUtils.generateRandomString(16)}`;
    this.db.runSync(
      `INSERT INTO sync_conflicts (id, op_id, entity_type, entity_id, local_payload, server_payload, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        conflictId,
        op.id,
        op.entityType,
        op.entityId,
        JSON.stringify(op.payload),
        JSON.stringify(serverVersion),
        Date.now(),
      ]
    );
    this.db.runSync(`UPDATE sync_operations SET status = 'conflict', updated_at = ? WHERE id = ?`, [
      Date.now(),
      op.id,
    ]);
  }

  async pull(entityTypes?: EntityType[]): Promise<PullResult> {
    if (!this.isOnline)
      return { entities: {} as Record<EntityType, unknown[]>, cursor: '', hasMore: false };

    // Placeholder for pull implementation
    return { entities: {} as Record<EntityType, unknown[]>, cursor: '', hasMore: false };
  }

  setOnline(online: boolean): void {
    this.isOnline = online;
    if (online && !this.syncInterval) {
      this.syncInterval = setInterval(() => this.processQueue(), 30000);
      this.processQueue();
    } else if (!online && this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  async getConflicts(): Promise<
    Array<{
      id: string;
      opId: string;
      entityType: EntityType;
      entityId: string;
      localPayload: unknown;
      serverPayload: unknown;
    }>
  > {
    return this.db.getAllSync(
      `SELECT id, op_id, entity_type, entity_id, local_payload, server_payload
       FROM sync_conflicts WHERE resolution IS NULL`
    );
  }

  async resolveConflict(
    conflictId: string,
    resolution: 'local' | 'server' | 'merged',
    mergedPayload?: unknown
  ): Promise<void> {
    const conflict = this.db.getFirstSync(`SELECT * FROM sync_conflicts WHERE id = ?`, [
      conflictId,
    ]);
    if (!conflict) throw new Error('Conflict not found');

    const finalPayload =
      resolution === 'merged'
        ? mergedPayload
        : resolution === 'local'
          ? JSON.parse(conflict.local_payload)
          : JSON.parse(conflict.server_payload);

    if (resolution !== 'server') {
      await this.enqueue(conflict.entity_type, conflict.entity_id, 'upsert', finalPayload);
    }

    this.db.runSync(`UPDATE sync_conflicts SET resolution = ?, resolved_at = ? WHERE id = ?`, [
      resolution,
      Date.now(),
      conflictId,
    ]);
    this.db.runSync(
      `UPDATE sync_operations SET status = 'completed', updated_at = ? WHERE id = ?`,
      [Date.now(), conflict.op_id]
    );
  }

  close(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
    this.db.closeSync();
  }
}
