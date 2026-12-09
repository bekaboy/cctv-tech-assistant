import { EntityType } from '@cctv/shared-types';
import { config } from '@cctv/config';
import { apiClient } from '@cctv/api-client';

export interface PullCursor {
  entityType: EntityType;
  cursor: string;
  updatedAt: number;
}

export interface PullResponse<T> {
  items: T[];
  cursor: string;
  hasMore: boolean;
}

export class PullManager {
  private cursors: Map<EntityType, string> = new Map();
  private lastPull: Map<EntityType, number> = new Map();
  private readonly MIN_PULL_INTERVAL = 5 * 60 * 1000;

  async pullEntity<T>(
    entityType: EntityType,
    params?: Record<string, unknown>
  ): Promise<PullResponse<T>> {
    const cursor = this.cursors.get(entityType);
    const now = Date.now();
    const lastPull = this.lastPull.get(entityType) ?? 0;

    if (now - lastPull < this.MIN_PULL_INTERVAL) {
      return { items: [], cursor: cursor ?? '', hasMore: false };
    }

    try {
      const response = await apiClient.sync.pull(entityType, {
        cursor,
        since: lastPull > 0 ? new Date(lastPull).toISOString() : undefined,
        ...params,
      });

      this.cursors.set(entityType, response.cursor);
      this.lastPull.set(entityType, now);

      return {
        items: response.items,
        cursor: response.cursor,
        hasMore: response.hasMore,
      };
    } catch (error) {
      console.error(`Pull failed for ${entityType}:`, error);
      return { items: [], cursor: cursor ?? '', hasMore: false };
    }
  }

  async pullAll(entityTypes: EntityType[]): Promise<Map<EntityType, PullResponse<unknown>>> {
    const results = new Map<EntityType, PullResponse<unknown>>();
    for (const entityType of entityTypes) {
      results.set(entityType, await this.pullEntity(entityType));
    }
    return results;
  }

  setCursor(entityType: EntityType, cursor: string): void {
    this.cursors.set(entityType, cursor);
  }

  getCursor(entityType: EntityType): string | undefined {
    return this.cursors.get(entityType);
  }

  resetCursor(entityType: EntityType): void {
    this.cursors.delete(entityType);
    this.lastPull.delete(entityType);
  }

  resetAll(): void {
    this.cursors.clear();
    this.lastPull.clear();
  }
}

export const pullManager = new PullManager();
