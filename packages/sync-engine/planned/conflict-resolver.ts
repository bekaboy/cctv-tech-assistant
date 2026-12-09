import { EntityType, ConflictResolution, SyncOpId } from '@cctv/shared-types';

export interface ConflictRecord {
  id: string;
  opId: SyncOpId;
  entityType: EntityType;
  entityId: string;
  localPayload: unknown;
  serverPayload: unknown;
  resolution?: ConflictResolution;
  resolvedAt?: number;
  createdAt: number;
}

export interface ConflictResolutionResult {
  resolved: boolean;
  payload?: unknown;
  resolution?: ConflictResolution;
}

export class ConflictResolver {
  private resolvers: Map<
    EntityType,
    (local: unknown, server: unknown) => ConflictResolutionResult
  > = new Map();

  registerResolver(
    entityType: EntityType,
    resolver: (local: unknown, server: unknown) => ConflictResolutionResult
  ): void {
    this.resolvers.set(entityType, resolver);
  }

  async resolve(conflict: ConflictRecord): Promise<ConflictResolutionResult> {
    const resolver = this.resolvers.get(conflict.entityType);
    if (!resolver) {
      return this.defaultResolution(conflict);
    }
    return resolver(conflict.localPayload, conflict.serverPayload);
  }

  private defaultResolution(conflict: ConflictRecord): ConflictResolutionResult {
    const local = conflict.localPayload as Record<string, unknown>;
    const server = conflict.serverPayload as Record<string, unknown>;

    const localUpdated = (local.updatedAt as number | undefined) ?? 0;
    const serverUpdated = (server.updatedAt as number | undefined) ?? 0;

    if (localUpdated > serverUpdated) {
      return { resolved: true, payload: local, resolution: 'client_wins' };
    } else if (serverUpdated > localUpdated) {
      return { resolved: true, payload: server, resolution: 'server_wins' };
    }

    return { resolved: false, resolution: 'manual' };
  }

  getMergeStrategy(entityType: EntityType): ConflictResolution {
    const strategies: Record<EntityType, ConflictResolution> = {
      job: 'manual',
      stage: 'manual',
      survey: 'manual',
      design: 'manual',
      quote: 'manual',
      commission: 'manual',
      handover: 'manual',
      maintenance: 'manual',
      equipment: 'server_wins',
      file: 'server_wins',
      user: 'server_wins',
      organization: 'server_wins',
    };
    return strategies[entityType] ?? 'manual';
  }
}

export const conflictResolver = new ConflictResolver();

conflictResolver.registerResolver('equipment', (local, server) => {
  const l = local as Record<string, unknown>;
  const s = server as Record<string, unknown>;
  if (s.verificationState === 'curator_verified' && l.verificationState !== 'curator_verified') {
    return { resolved: true, payload: s, resolution: 'server_wins' };
  }
  if (l.verificationState === 'curator_verified' && s.verificationState !== 'curator_verified') {
    return { resolved: true, payload: l, resolution: 'client_wins' };
  }
  return { resolved: false, resolution: 'manual' };
});

conflictResolver.registerResolver('quote', (local, server) => {
  const l = local as Record<string, unknown>;
  const s = server as Record<string, unknown>;
  if (s.status === 'approved' && l.status !== 'approved') {
    return { resolved: true, payload: s, resolution: 'server_wins' };
  }
  return { resolved: false, resolution: 'manual' };
});

conflictResolver.registerResolver('stage', (local, server) => {
  const l = local as Record<string, unknown>;
  const s = server as Record<string, unknown>;
  if (s.gatePassed && !l.gatePassed) {
    return { resolved: true, payload: s, resolution: 'server_wins' };
  }
  return { resolved: false, resolution: 'manual' };
});
