import { SyncOperation, SyncStatus, EntityType } from '@cctv/shared-types';
import { config } from '@cctv/config';
import { apiClient } from '@cctv/api-client';
import { conflictResolver, ConflictRecord } from './conflict-resolver';

export interface PushResult {
  synced: number;
  conflicts: ConflictRecord[];
  failed: number;
}

export class PushManager {
  private pendingConflicts: Map<string, ConflictRecord> = new Map();
  private readonly BATCH_SIZE = 20;
  private readonly MAX_RETRIES = 3;

  async pushOperations(operations: SyncOperation[]): Promise<PushResult> {
    let synced = 0;
    const conflicts: ConflictRecord[] = [];
    let failed = 0;

    for (let i = 0; i < operations.length; i += this.BATCH_SIZE) {
      const batch = operations.slice(i, i + this.BATCH_SIZE);
      const batchResult = await this.pushBatch(batch);
      synced += batchResult.synced;
      conflicts.push(...batchResult.conflicts);
      failed += batchResult.failed;
    }

    return { synced, conflicts, failed };
  }

  private async pushBatch(operations: SyncOperation[]): Promise<PushResult> {
    let synced = 0;
    const conflicts: ConflictRecord[] = [];
    let failed = 0;

    for (const op of operations) {
      try {
        const response = await apiClient.sync.push({
          id: op.id,
          entityType: op.entityType,
          entityId: op.entityId,
          operation: op.operation,
          payload: op.payload,
          idempotencyKey: op.idempotencyKey,
        });

        if (response.conflict) {
          const conflict: ConflictRecord = {
            id: `conflict_${op.id}`,
            opId: op.id,
            entityType: op.entityType,
            entityId: op.entityId,
            localPayload: op.payload,
            serverPayload: response.serverVersion,
            createdAt: Date.now(),
          };
          conflicts.push(conflict);
          this.pendingConflicts.set(conflict.id, conflict);
        } else {
          synced++;
        }
      } catch (error) {
        if (error instanceof Response && error.status === 409) {
          const conflictData = await error.json();
          const conflict: ConflictRecord = {
            id: `conflict_${op.id}`,
            opId: op.id,
            entityType: op.entityType,
            entityId: op.entityId,
            localPayload: op.payload,
            serverPayload: conflictData.serverVersion,
            createdAt: Date.now(),
          };
          conflicts.push(conflict);
          this.pendingConflicts.set(conflict.id, conflict);
        } else {
          failed++;
          console.error(`Push failed for ${op.id}:`, error);
        }
      }
    }

    return { synced, conflicts, failed };
  }

  async resolveConflict(
    conflictId: string,
    resolution: 'local' | 'server' | 'merged',
    mergedPayload?: unknown
  ): Promise<boolean> {
    const conflict = this.pendingConflicts.get(conflictId);
    if (!conflict) return false;

    let finalPayload: unknown;
    switch (resolution) {
      case 'local':
        finalPayload = conflict.localPayload;
        break;
      case 'server':
        finalPayload = conflict.serverPayload;
        break;
      case 'merged':
        finalPayload = mergedPayload;
        break;
      default:
        return false;
    }

    try {
      await apiClient.sync.resolveConflict(conflict.opId, {
        resolution,
        payload: finalPayload,
      });
      this.pendingConflicts.delete(conflictId);
      return true;
    } catch (error) {
      console.error(`Conflict resolution failed for ${conflictId}:`, error);
      return false;
    }
  }

  async autoResolveConflicts(): Promise<number> {
    let resolved = 0;
    for (const [id, conflict] of this.pendingConflicts) {
      const strategy = conflictResolver.getMergeStrategy(conflict.entityType);
      if (strategy !== 'manual') {
        const result = await conflictResolver.resolve(conflict);
        if (result.resolved && result.resolution === strategy) {
          await this.resolveConflict(id, result.resolution!, result.payload);
          resolved++;
        }
      }
    }
    return resolved;
  }

  getPendingConflicts(): ConflictRecord[] {
    return Array.from(this.pendingConflicts.values());
  }

  clearConflicts(): void {
    this.pendingConflicts.clear();
  }
}

export const pushManager = new PushManager();
