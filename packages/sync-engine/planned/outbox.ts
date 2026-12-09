import { openDatabaseSync, SQLiteDatabase } from 'expo-sqlite';
import {
  SyncOperation,
  EntityType,
  OperationType,
  SyncStatus,
  IdempotencyKey,
  SyncOpId,
} from '@cctv/shared-types';

export class Outbox {
  private db: SQLiteDatabase;

  constructor(db: SQLiteDatabase) {
    this.db = db;
  }

  async append(
    op: Omit<SyncOperation, 'id' | 'retries' | 'status' | 'created_at' | 'updated_at'>
  ): Promise<SyncOpId> {
    const id = `sync_${Date.now()}_${Math.random().toString(36).substring(7)}` as SyncOpId;
    this.db.runSync(
      `INSERT INTO sync_operations (id, entity_type, entity_id, operation, payload, timestamp, idempotency_key, organization_id, device_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        op.entityType,
        op.entityId,
        op.operation,
        JSON.stringify(op.payload),
        op.timestamp,
        op.idempotencyKey,
        op.organizationId,
        op.deviceId,
      ]
    );
    return id;
  }

  async getPending(limit: number = 50): Promise<SyncOperation[]> {
    return this.db.getAllSync(
      `SELECT * FROM sync_operations
       WHERE status IN ('pending', 'failed') AND retries < 3
       ORDER BY timestamp ASC
       LIMIT ?`,
      [limit]
    );
  }

  async markCompleted(id: SyncOpId): Promise<void> {
    this.db.runSync(
      `UPDATE sync_operations SET status = 'completed', updated_at = ? WHERE id = ?`,
      [Date.now(), id]
    );
  }

  async markFailed(id: SyncOpId, error: string): Promise<void> {
    this.db.runSync(
      `UPDATE sync_operations SET status = 'failed', error = ?, retries = retries + 1, updated_at = ? WHERE id = ?`,
      [error, Date.now(), id]
    );
  }

  async markConflict(id: SyncOpId): Promise<void> {
    this.db.runSync(`UPDATE sync_operations SET status = 'conflict', updated_at = ? WHERE id = ?`, [
      Date.now(),
      id,
    ]);
  }

  async getByIdempotencyKey(key: IdempotencyKey): Promise<SyncOperation | null> {
    return this.db.getFirstSync(`SELECT * FROM sync_operations WHERE idempotency_key = ?`, [key]);
  }

  async getByEntity(entityType: EntityType, entityId: string): Promise<SyncOperation[]> {
    return this.db.getAllSync(
      `SELECT * FROM sync_operations WHERE entity_type = ? AND entity_id = ? ORDER BY timestamp DESC`,
      [entityType, entityId]
    );
  }

  async cleanupCompleted(olderThanMs: number = 7 * 24 * 60 * 60 * 1000): Promise<number> {
    const result = this.db.runSync(
      `DELETE FROM sync_operations WHERE status = 'completed' AND updated_at < ?`,
      [Date.now() - olderThanMs]
    );
    return result.changes;
  }
}
