# Offline Sync Protocol

**Status:** Proposed protocol; no implementation or test suite exists.  
**Date:** 2026-12-07  
**Related:** architecture §9, ADR-0006, API contract §5.10, database ERD §4.8.

---

## 1. Goals

1. Field work continues without connectivity.
2. No evidence, money, gate, approval, or signature is silently lost or overwritten.
3. Every operation is idempotent and replay-safe.
4. Conflicts are explicit, entity-specific, and resolvable.
5. The client never claims "synced" without a server acknowledgement.
6. The protocol is testable with deterministic vectors.

---

## 2. Local model

Each synced entity has:

| Field              | Meaning                                      |
| ------------------ | -------------------------------------------- |
| `id`               | UUID generated on device; accepted by server |
| `organization_id`  | Tenant                                       |
| `version`          | Last known server version                    |
| `local_updated_at` | Device clock, metadata only                  |
| `sync_state`       | `local_only                                  | pending | syncing | synced | failed | conflict` |
| `deleted_at`       | Tombstone where applicable                   |
| `server_snapshot`  | Last acknowledged snapshot/hash              |

Local tables (proposed): `local_jobs`, `local_customers`, `local_sites`, `local_surveys`, `local_designs`,
`local_quotes`, `local_assets`, `local_tests`, `local_tasks`, `local_equipment`, `outbox_operations`,
`outbox_attachments`, `sync_cursors`, `sync_conflicts`, `local_settings`, `entitlement_cache`.

---

## 3. Operation envelope

```json
{
  "opId": "018f...",
  "type": "survey.update",
  "entityId": "018f...",
  "baseVersion": 7,
  "dependsOn": ["018e..."],
  "payload": {},
  "clientSequence": 42,
  "createdAt": "2026-12-07T10:00:00Z",
  "attempts": 0,
  "nextAttemptAt": null,
  "lastError": null
}
```

Rules:

- `opId` is a UUID and the idempotency key.
- `type` is an allowlisted command, not a raw table write.
- `baseVersion` is the version the client edited; `0` for create.
- `dependsOn` prevents ordering violations (e.g. quote issue before lines).
- `clientSequence` is monotonic per device, used for ordering/debugging, not authority.
- Payloads validate locally and again on the server.
- Failed operations remain visible; never silently dropped.
- Authentication/validation failures stop retry and require user action.

### 3.1 Operation types (initial)

| Type                                  | Entity            | Notes                                    |
| ------------------------------------- | ----------------- | ---------------------------------------- |
| `customer.create` / `customer.update` | Customer          | Field-level merge                        |
| `site.create` / `site.update`         | Site              | Field-level merge                        |
| `job.create` / `job.update`           | Job               | Metadata                                 |
| `job.transition`                      | Job               | Server-version conflict; manual          |
| `survey.update`                       | Survey            | Section-level merge                      |
| `survey.camera_position.upsert`       | Camera position   | Entity-level                             |
| `survey.photo.link`                   | Survey            | After file finalize                      |
| `design.camera.upsert`                | Design camera     | Entity-level                             |
| `design.version.approve`              | Design            | High-risk; online review may be required |
| `sizing.snapshot.create`              | Sizing snapshot   | Immutable                                |
| `quote.line.upsert` / `delete`        | Quote line        | Draft only; field-level conflict         |
| `quote.issue`                         | Quote             | Requires all lines; immutable result     |
| `quote.decision.create`               | Quote decision    | Append-only                              |
| `install.task.update`                 | Install task      | Manual conflict                          |
| `install.deviation.create`            | Deviation         | Append-only                              |
| `commission.result.create`            | Test result       | Append-only                              |
| `commission.signoff`                  | Commission        | High-risk; online review may be required |
| `handover.acceptance.create`          | Acceptance        | Append-only                              |
| `asset.create` / `asset.update`       | Asset             | Idempotent by UUID/item key              |
| `maintenance.visit.update`            | Maintenance visit | Manual conflict                          |

Unsupported type → `400 UNSUPPORTED_OPERATION`; the client marks it failed, not retried blindly.

---

## 4. Push

`POST /v1/sync/push`

```json
{
  "deviceId": "uuid",
  "clientTime": "2026-12-07T10:00:00Z",
  "schemaVersion": 1,
  "operations": [
    {
      "opId": "uuid",
      "type": "survey.update",
      "entityId": "uuid",
      "baseVersion": 7,
      "dependsOn": [],
      "payload": {},
      "clientSequence": 42
    }
  ]
}
```

### 4.1 Response

```json
{
  "results": [
    {
      "opId": "uuid",
      "status": "applied",
      "entityId": "uuid",
      "version": 8,
      "serverTime": "2026-12-07T10:00:02Z"
    },
    {
      "opId": "uuid",
      "status": "conflict",
      "code": "STAGE_CHANGED",
      "serverVersion": 9,
      "conflict": {}
    },
    {
      "opId": "uuid",
      "status": "blocked",
      "code": "DEPENDENCY_PENDING",
      "dependsOn": ["uuid"]
    },
    {
      "opId": "uuid",
      "status": "rejected",
      "code": "VALIDATION_FAILED",
      "errors": []
    }
  ],
  "serverTime": "2026-12-07T10:00:02Z",
  "nextPullCursor": "opaque"
}
```

Statuses:

| Status                   | Meaning                                     | Client action                           |
| ------------------------ | ------------------------------------------- | --------------------------------------- |
| `applied`                | Committed; version returned                 | Mark synced                             |
| `duplicate`              | Already processed; original result returned | Mark synced                             |
| `conflict`               | Version/domain conflict                     | Create conflict record; manual          |
| `blocked`                | Dependency not applied                      | Keep pending; retry after dependency    |
| `rejected`               | Validation/auth/domain failure              | Mark failed; show error; no blind retry |
| `requires_online_review` | High-risk change needs review               | Keep pending; prompt user               |

### 4.2 Batch rules

- Batch size ≤ 50 operations / ≤ 1 MB payload (proposed).
- Per-operation transaction; one malformed operation does not roll back independent successes.
- Operations for the same entity are processed in `clientSequence` order.
- `dependsOn` is honored; cycles are rejected.
- The server records `processed_sync_operations` for replay.
- Batch response is ordered like the request.

### 4.3 Server-side validation

1. Authenticate/authorize device, user, organization.
2. Validate schema and allowlisted type.
3. Check idempotency (`opId`).
4. Check `baseVersion` and domain rules.
5. Apply in a transaction; write `change_log` and audit.
6. Return the new version/snapshot hash.

---

## 5. Pull

`GET /v1/sync/pull?cursor=<opaque>&limit=100`

Response:

```json
{
  "changes": [
    {
      "entityType": "job",
      "entityId": "uuid",
      "operation": "upsert",
      "version": 8,
      "payload": {},
      "changedAt": "2026-12-07T10:00:02Z"
    }
  ],
  "nextCursor": "opaque",
  "hasMore": true,
  "serverTime": "2026-12-07T10:00:02Z"
}
```

Rules:

- Cursor is opaque, signed, scoped to organization/device/role.
- Reads `change_log` ordered by monotonic id.
- Only changes visible to the authenticated organization/role.
- Tombstones included.
- Client applies only if local record is `synced`; otherwise creates a conflict.
- Pull never mutates unsynced local work.
- Expired/incompatible cursor → `409 SYNC_CURSOR_EXPIRED` with `full_resync_required`.
- Full resync downloads the authorized working set, not the platform.

---

## 6. Conflict policy

| Entity/operation         | Policy                              | Resolution                                     |
| ------------------------ | ----------------------------------- | ---------------------------------------------- |
| Stage transition         | Server-version conflict             | Manual; show both; no blind overwrite          |
| Issued quote/version     | Immutable                           | Create a new draft revision; never edit issued |
| Quote draft lines        | Field-level base-version conflict   | Manual merge for amount/quantity/tax           |
| Survey answers           | Section-level merge if independent  | Same-field change → manual                     |
| Customer/site metadata   | Field-level merge where independent | Same-field → manual                            |
| Install task status      | Manual; preserve both histories     | Blockers never silently closed                 |
| Test result              | Append-only                         | Both retained                                  |
| Evidence/photo/signature | Append-only; dedupe by hash         | Never drop                                     |
| Asset creation           | Idempotent by client UUID/item key  | Duplicate prevented                            |
| Entitlement              | Server wins                         | Refresh before protected action                |

**No generic last-write-wins** for money, gates, approvals, signatures, or evidence.

### 6.1 Conflict record

```json
{
  "id": "uuid",
  "entityType": "survey",
  "entityId": "uuid",
  "opId": "uuid",
  "code": "SECTION_CONFLICT",
  "local": { "version": 7, "payload": {}, "updatedAt": "..." },
  "server": { "version": 9, "payload": {}, "updatedAt": "..." },
  "createdAt": "...",
  "resolvedAt": null,
  "resolution": null
}
```

The UI shows a side-by-side diff, field-level choices, and a clear consequence. Resolution creates a new operation with
the current server version.

---

## 7. Attachments

1. Capture locally; compute SHA-256, MIME, dimensions, size.
2. Store in `outbox_attachments` with `state` (`local | queued | uploading | uploaded | finalized | failed`).
3. Request presigned URL; upload; finalize; link to entity.
4. Resume partial upload with a new URL; never reuse an expired URL.
5. Compress a display copy; retain original per policy.
6. Strip EXIF/location by default unless consent/purpose.
7. Upload failure does not delete the local original until server acknowledgment and policy allow.
8. Deduplicate by hash; append-only evidence.
9. A file with unknown malware state is not served to others until validated where scanning is enabled.

Attachment op:

```json
{
  "opId": "uuid",
  "type": "file.finalize",
  "entityId": "uuid",
  "payload": {
    "fileId": "uuid",
    "sha256": "...",
    "mime": "image/jpeg",
    "sizeBytes": 123456,
    "width": 1920,
    "height": 1080
  }
}
```

---

## 8. Cursors and change log

- `change_log.id` is a `bigserial`, monotonic per database.
- Cursor encodes organization, last id, schema version, and a signature.
- Cursor expiry proposed 30 days; tune with pilot.
- A role/organization change invalidates cursors.
- Full resync is scoped and resumable.
- Change payloads are full snapshots for small entities and references for large files.

---

## 9. Retry and backoff

- Exponential backoff with jitter: 2s, 4s, 8s, 16s, 32s, 60s cap.
- `401` → refresh once; if refresh fails, stop and prompt sign-in.
- `403`/`422` → stop; show error; no blind retry.
- `409` → conflict record; no retry until resolved.
- `429` → honor `Retry-After`.
- `5xx`/network → retry with backoff; keep pending.
- Device revoked → stop sync; prompt re-registration; local evidence remains.

---

## 10. Sync UX contract

Show:

- Last successful sync time.
- Pending operation/upload count and size.
- Per-item state/error.
- Conflict list with side-by-side resolution.
- Manual retry and "sync only on Wi-Fi" (if implemented).
- Storage pressure warning before unsynced evidence is affected.
- "Synced" only after server acknowledgement.

---

## 11. Security

- Every push/pull is authenticated, authorized, and organization-scoped.
- Device binding is checked; revoked devices cannot sync.
- Payloads validated; no raw SQL/table writes.
- Idempotency records protected; no cross-tenant leakage.
- File uploads are private, type/size checked, and signed.
- Logs redact PII/tokens; `opId` is safe to log.
- Replay of an old operation returns the original result, not a duplicate effect.
- Clock skew is tolerated; server time is authoritative.

---

## 12. Test vectors

### 12.1 Happy path

1. Create job offline (`baseVersion: 0`) → push → `applied`, version 1.
2. Update survey offline (`baseVersion: 0`) → push → applied.
3. Pull from cursor 0 → sees job/survey.
4. Replay same op → `duplicate`, no duplicate row.

### 12.2 Version conflict

1. Device A edits job at version 7.
2. Device B transitions job to version 8.
3. Device A pushes `baseVersion: 7` → `conflict`, `serverVersion: 8`.
4. UI shows both; A resolves against 8 → applied, version 9.

### 12.3 Dependency

1. Quote lines queued, then `quote.issue` with `dependsOn` lines.
2. Lines fail validation → issue returns `blocked`.
3. Fix lines, retry → issue applies.

### 12.4 Duplicate delivery

1. Push op; response lost.
2. Client retries same `opId`.
3. Server returns original `applied` result; no duplicate asset/quote.

### 12.5 Expired cursor

1. Cursor older than retention.
2. Pull returns `SYNC_CURSOR_EXPIRED`.
3. Client performs scoped full resync; unsynced work preserved.

### 12.6 Evidence

1. Photo captured offline; hash stored.
2. Upload interrupted after bytes sent but before finalize.
3. Retry with new URL; finalize; link; no duplicate.
4. Same photo uploaded twice → dedupe by hash, one file link.

### 12.7 High-risk

1. Technician signs off commissioning offline.
2. Policy requires online review.
3. Push returns `requires_online_review`; record stays pending; no fake success.

### 12.8 Auth/device

1. Refresh token expired → 401.
2. Refresh succeeds → retry.
3. Device revoked → 403/401; sync stops; local evidence retained.

### 12.9 Clock skew/storage

1. Device clock +2 hours; server time used for ordering.
2. Storage full before upload → warning; no data loss; free space and retry.

---

## 13. Open items

- Exact cursor signing/key rotation.
- Batch/payload limits after measurement.
- Whether `change_log` stores full snapshots or deltas per entity.
- Conflict UI merge rules for each field.
- Retention of idempotency/processed operations.
- High-risk operation list requiring online review.
- Wi-Fi-only sync implementation.

**Status:** Protocol proposed. No sync code or test suite exists.
