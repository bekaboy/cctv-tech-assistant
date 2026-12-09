import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SyncEngine } from './sync-engine';
import { Outbox } from './outbox';
import { PullManager, pullManager } from './pull-manager';
import { PushManager, pushManager } from './push-manager';
import { AttachmentSync } from './attachment-sync';
import { ConflictResolver, conflictResolver } from './conflict-resolver';
import { DeviceId, OrganizationId } from '@cctv/shared-types';
import { openDatabaseSync } from 'expo-sqlite';

interface SyncState {
  syncEngine: SyncEngine | null;
  outbox: Outbox | null;
  pullManager: PullManager;
  pushManager: PushManager;
  attachmentSync: AttachmentSync | null;
  conflictResolver: ConflictResolver;
  isOnline: boolean;
  lastSyncAt: number | null;
  syncInProgress: boolean;
  pendingCount: number;
  conflictCount: number;

  initialize: (deviceId: DeviceId, organizationId: OrganizationId) => void;
  setOnline: (online: boolean) => void;
  enqueue: (
    entityType: string,
    entityId: string,
    operation: string,
    payload: unknown
  ) => Promise<string>;
  sync: () => Promise<void>;
  pull: (entityTypes?: string[]) => Promise<void>;
  getConflicts: () => Promise<unknown[]>;
  resolveConflict: (
    conflictId: string,
    resolution: 'local' | 'server' | 'merged',
    mergedPayload?: unknown
  ) => Promise<boolean>;
  updatePendingCount: () => Promise<void>;
  cleanup: () => Promise<void>;
}

export const useSyncStore = create<SyncState>()(
  persist(
    (set, get) => ({
      syncEngine: null,
      outbox: null,
      pullManager,
      pushManager,
      attachmentSync: null,
      conflictResolver,
      isOnline: false,
      lastSyncAt: null,
      syncInProgress: false,
      pendingCount: 0,
      conflictCount: 0,

      initialize: (deviceId: DeviceId, organizationId: OrganizationId) => {
        const db = openDatabaseSync('cctv_sync.db');
        const syncEngine = new SyncEngine(deviceId, organizationId);
        const outbox = new Outbox(db);
        const attachmentSync = new AttachmentSync(db);

        set({
          syncEngine,
          outbox,
          attachmentSync,
          deviceId,
          organizationId,
        });
      },

      setOnline: (online: boolean) => {
        const { syncEngine } = get();
        if (syncEngine) {
          syncEngine.setOnline(online);
        }
        set({ isOnline: online });
      },

      enqueue: async (entityType, entityId, operation, payload) => {
        const { syncEngine } = get();
        if (!syncEngine) throw new Error('Sync engine not initialized');
        return syncEngine.enqueue(entityType as any, entityId, operation as any, payload);
      },

      sync: async () => {
        const { syncEngine, pushManager, outbox } = get();
        if (!syncEngine || !outbox) return;

        set({ syncInProgress: true });
        try {
          const result = await syncEngine.processQueue();
          await get().updatePendingCount();
          const conflicts = await syncEngine.getConflicts();
          set({ conflictCount: conflicts.length });
        } finally {
          set({ syncInProgress: false, lastSyncAt: Date.now() });
        }
      },

      pull: async entityTypes => {
        const { syncEngine } = get();
        if (!syncEngine) return;
        await syncEngine.pull(entityTypes as any);
      },

      getConflicts: async () => {
        const { syncEngine } = get();
        if (!syncEngine) return [];
        return syncEngine.getConflicts();
      },

      resolveConflict: async (conflictId, resolution, mergedPayload) => {
        const { syncEngine } = get();
        if (!syncEngine) return false;
        return syncEngine.resolveConflict(conflictId, resolution, mergedPayload);
      },

      updatePendingCount: async () => {
        const { outbox } = get();
        if (!outbox) return;
        const pending = await outbox.getPending(1000);
        set({ pendingCount: pending.length });
      },

      cleanup: async () => {
        const { syncEngine, outbox, attachmentSync } = get();
        if (outbox) await outbox.cleanupCompleted();
        if (attachmentSync) await attachmentSync.cleanupCompleted();
        if (syncEngine) syncEngine.close();
        set({
          syncEngine: null,
          outbox: null,
          attachmentSync: null,
          isOnline: false,
          lastSyncAt: null,
          syncInProgress: false,
          pendingCount: 0,
          conflictCount: 0,
        });
      },
    }),
    {
      name: 'sync-store',
      storage: createJSONStorage(() => ({
        getItem: async name => {
          // This would use MMKV or AsyncStorage in real app
          return null;
        },
        setItem: async (name, value) => {},
        removeItem: async name => {},
      })),
      partialize: state => ({
        isOnline: state.isOnline,
        lastSyncAt: state.lastSyncAt,
      }),
    }
  )
);
