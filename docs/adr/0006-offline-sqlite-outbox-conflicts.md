# ADR-0006: Offline SQLite, Outbox, and Conflict Policy

- Status: Proposed
- Date: 2026-12-07
- Owner/decision-maker: Engineering/security
- Related requirements: OFF-001..013; NFR reliability
- Related research: Expo SQLite; WatermelonDB/PowerSync evaluation

## Context

Field work happens without reliable connectivity. The app must survive interruption, app termination, duplicate
delivery, and conflicts without losing evidence or silently overwriting money/gates/approvals.

## Decision

- Use **Expo SQLite** as the local working copy.
- Every mutation is a named domain command with local validation.
- A **durable outbox** stores `opId`, type, entity, baseVersion, dependencies, payload, timestamps, attempts, and last
  error.
- `opId` is the idempotency key; server replays return the original result.
- Push batches up to 50 operations; per-operation transactions; dependency failures return `blocked`.
- Pull uses an opaque server cursor over `change_log`; expired cursors require a scoped full resync.
- Conflict policy is entity-specific (see architecture §9.6). No generic last-write-wins for stages, quotes, approvals,
  signatures, money, or evidence.
- Evidence is append-only and deduplicated by hash.
- The app shows `local_only | pending | syncing | synced | failed | conflict`; never claims synced without
  acknowledgement.
- Failed operations remain visible and retryable; auth/validation failures stop retry and require user action.

## Alternatives considered

- **WatermelonDB:** strong reactive DB and sync primitives, but a second data model and generic sync semantics; rejected
  for MVP.
- **PowerSync:** managed sync, but adds a provider dependency and still needs domain conflict rules; rejected for MVP.
- **Firebase/Firestore:** vendor lock-in, offline semantics, and query limits; rejected.
- **No offline:** unacceptable for field work; rejected.

## Consequences

Positive: control, testability, no provider lock-in, explicit conflicts.

Negative: we own sync code and must test it hard; SQLite is not encrypted by default (see ADR-0012).

Security: local data can be exposed on a lost device; no credentials; app lock/SQLCipher evaluation required. Server
authorization remains authoritative.

## Validation

- Test vectors for duplicate, 409, 401, 422, 429, 5xx, cursor expiry, app termination, clock skew, storage full, device
  revocation.
- Chaos tests on a real device with airplane mode and process kill.
- No evidence loss in any tested path.
- Reconsider only with measured complexity/bug evidence.

## Approval

No approval recorded. Proposed.
