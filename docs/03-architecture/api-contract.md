# API Contract

**Status:** Proposed contract outline; no OpenAPI document or server exists.  
**Base URL:** `https://api.<environment>.<domain>/v1`  
**Date:** 2026-12-07  
**Related:** architecture §7, ADR-0017, database ERD, sync protocol.

---

## 1. Conventions

- REST over HTTPS; JSON unless file upload/download.
- Versioned path `/v1`; breaking changes require `/v2` or an expand/contract migration.
- OpenAPI 3.1 generated from `packages/contracts` (Zod) or a proven bridge.
- All timestamps ISO 8601 UTC (`2026-12-07T10:00:00Z`).
- Money: integer minor units + `currency: "ETB"`; never floats.
- IDs: UUID strings.
- Cursor pagination; no offset pagination for large sets.
- Filter/sort allowlists; unknown parameters return `400`.
- Mutable resources return `version`; updates require `baseVersion`.
- `Idempotency-Key` required for sync replay and all future payment mutations.
- Errors: `application/problem+json` with a stable `code`.
- No stack traces, SQL, secrets, or other-tenant existence leaks.
- Localized user copy is generated from stable codes on the client; the API is not the translation system.

---

## 2. Authentication

| Mechanism                     | Use                                          |
| ----------------------------- | -------------------------------------------- |
| Bearer access JWT             | Mobile/PWA/admin API calls                   |
| Opaque rotating refresh token | Mobile secure storage; admin HttpOnly cookie |
| Device challenge/response     | Bind a device installation to a session      |
| Admin MFA (TOTP proposed)     | Admin login/step-up                          |

Headers:

```
Authorization: Bearer <access-token>
X-Device-Id: <uuid>
X-App-Version: <semver>
X-Platform: android|ios-pwa|web-admin
X-Request-Id: <uuid>        (client-generated, echoed)
Idempotency-Key: <uuid>     (mutations that support replay)
```

Access token claims: `sub`, `session_id`, `device_id`, `org_id`, `role`, `iat`, `exp`, `kid`.

---

## 3. Error model

```json
{
  "type": "https://api.example.invalid/problems/stage-gate",
  "title": "Stage gate is incomplete",
  "status": 409,
  "code": "JOB_STAGE_GATE_INCOMPLETE",
  "detail": "Three required survey fields are missing.",
  "errors": [{ "field": "survey.cameraPositions[2].purpose", "code": "REQUIRED", "message": "Select a purpose." }],
  "traceId": "01J..."
}
```

### 3.1 Stable codes

| HTTP | Code                        | Meaning                              |
| ---: | --------------------------- | ------------------------------------ |
|  400 | `VALIDATION_FAILED`         | Schema/field validation              |
|  400 | `UNKNOWN_FILTER`            | Filter/sort not allowlisted          |
|  401 | `AUTH_REQUIRED`             | Missing/expired access token         |
|  401 | `REFRESH_INVALID`           | Refresh token invalid/revoked/reused |
|  403 | `FORBIDDEN`                 | Authenticated but not allowed        |
|  403 | `MFA_REQUIRED`              | Step-up needed                       |
|  404 | `NOT_FOUND`                 | Resource absent or not visible       |
|  409 | `VERSION_CONFLICT`          | `baseVersion` mismatch               |
|  409 | `JOB_STAGE_GATE_INCOMPLETE` | Gate requirements missing            |
|  409 | `ILLEGAL_STAGE_TRANSITION`  | Invalid transition                   |
|  409 | `IDEMPOTENCY_KEY_REUSED`    | Same key, different payload          |
|  409 | `QUOTE_IMMUTABLE`           | Attempt to edit issued version       |
|  409 | `SYNC_CURSOR_EXPIRED`       | Full resync required                 |
|  422 | `DOMAIN_RULE_FAILED`        | Valid shape, invalid domain state    |
|  429 | `RATE_LIMITED`              | Retry-After provided                 |
|  500 | `INTERNAL_ERROR`            | No internal detail                   |
|  503 | `DEPENDENCY_UNAVAILABLE`    | DB/storage/queue issue               |

---

## 4. Pagination, filtering, concurrency

### 4.1 Cursor

```
GET /v1/jobs?limit=25&cursor=eyJpZCI6...
```

Response:

```json
{
  "data": [],
  "page": { "nextCursor": "...", "hasMore": true },
  "meta": { "requestId": "..." }
}
```

- `limit` default 25, max 100.
- Cursor is opaque, signed/scoped to the query and organization.
- Invalid/expired cursor → `400 INVALID_CURSOR` (not a silent reset).

### 4.2 Concurrency

```
PATCH /v1/jobs/:id
{ "baseVersion": 7, "title": "..." }
```

Mismatch:

```json
{
  "type": "https://api.example.invalid/problems/version-conflict",
  "title": "Version conflict",
  "status": 409,
  "code": "VERSION_CONFLICT",
  "currentVersion": 9,
  "current": { "...": "server snapshot or link" },
  "traceId": "..."
}
```

No blind overwrite. Critical entities (stage, quote, test, approval) require manual resolution.

### 4.3 Idempotency

- Client sends `Idempotency-Key` (UUID).
- Server stores organization, actor, route, key, request hash, response status/body hash, expiry.
- Same key + same payload → original response.
- Same key + different payload → `409 IDEMPOTENCY_KEY_REUSED`.
- Replay window proposed 30 days for sync, longer for future payments.

---

## 5. Resource map

### 5.1 Auth and me

| Method    | Path                    | Purpose                        | Auth                 |
| --------- | ----------------------- | ------------------------------ | -------------------- |
| POST      | `/auth/register`        | Create account                 | Public, rate-limited |
| POST      | `/auth/login`           | Sign in                        | Public, rate-limited |
| POST      | `/auth/refresh`         | Rotate refresh                 | Refresh token        |
| POST      | `/auth/logout`          | Revoke session                 | Bearer               |
| POST      | `/auth/password/forgot` | Request reset                  | Public, rate-limited |
| POST      | `/auth/password/reset`  | Reset password                 | Token                |
| POST      | `/auth/mfa/enroll`      | Begin TOTP enrollment          | Bearer               |
| POST      | `/auth/mfa/verify`      | Verify TOTP/step-up            | Bearer               |
| GET       | `/me`                   | Current profile/memberships    | Bearer               |
| PATCH     | `/me`                   | Update profile                 | Bearer               |
| GET/PATCH | `/me/preferences`       | Language, units, notifications | Bearer               |

### 5.2 Organizations, members, devices

| Method | Path                                     | Purpose                      |
| ------ | ---------------------------------------- | ---------------------------- |
| POST   | `/organizations`                         | Create organization          |
| GET    | `/organizations/current`                 | Current organization         |
| PATCH  | `/organizations/current`                 | Update organization          |
| GET    | `/organizations/current/members`         | List members                 |
| POST   | `/organizations/current/invitations`     | Invite member                |
| POST   | `/invitations/:token/accept`             | Accept invitation            |
| PATCH  | `/organizations/current/members/:userId` | Change role/status           |
| GET    | `/devices`                               | List devices                 |
| POST   | `/devices/register`                      | Register installation        |
| POST   | `/devices/:id/challenge`                 | Request challenge            |
| POST   | `/devices/:id/verify`                    | Verify challenge             |
| DELETE | `/devices/:id`                           | Revoke device                |
| GET    | `/entitlements/current`                  | Current entitlement snapshot |
| POST   | `/admin/organizations/:id/entitlements`  | Admin pilot provisioning     |

### 5.3 Customers, sites, jobs

| Method    | Path                          | Purpose              |
| --------- | ----------------------------- | -------------------- |
| GET/POST  | `/customers`                  | List/create          |
| GET/PATCH | `/customers/:id`              | Detail/update        |
| GET/POST  | `/customers/:id/contacts`     | Contacts             |
| GET/POST  | `/sites`                      | List/create          |
| GET/PATCH | `/sites/:id`                  | Detail/update        |
| GET/POST  | `/jobs`                       | List/create          |
| GET/PATCH | `/jobs/:id`                   | Detail/update        |
| POST      | `/jobs/:id/stage-transitions` | Transition command   |
| GET       | `/jobs/:id/stage-events`      | Stage history        |
| POST      | `/jobs/:id/stage-exceptions`  | Authorized exception |
| GET/POST  | `/jobs/:id/assignments`       | Assignees            |
| GET/POST  | `/jobs/:id/comments`          | Comments             |
| GET       | `/jobs/:id/activity`          | Readable timeline    |

Create job example:

```json
POST /v1/jobs
{
  "customerId": "uuid",
  "siteId": "uuid",
  "title": "Warehouse perimeter",
  "jobType": "installation",
  "reference": "CCT-1042"
}
```

Stage transition:

```json
POST /v1/jobs/:id/stage-transitions
{
  "fromStage": "survey",
  "toStage": "design",
  "baseVersion": 7,
  "reason": "Survey complete",
  "idempotencyKey": "uuid"
}
```

### 5.4 Survey

| Method       | Path                                            | Purpose                      |
| ------------ | ----------------------------------------------- | ---------------------------- |
| GET/PUT      | `/jobs/:id/survey`                              | Read/upsert survey           |
| PATCH        | `/jobs/:id/survey/sections/:key`                | Section answers              |
| GET/POST     | `/jobs/:id/survey/camera-positions`             | Positions                    |
| PATCH/DELETE | `/jobs/:id/survey/camera-positions/:positionId` | Edit/remove                  |
| POST         | `/jobs/:id/survey/photos`                       | Link uploaded photo          |
| GET          | `/jobs/:id/survey/completeness`                 | Required/recommended/unknown |

### 5.5 Design, coverage, sizing

| Method       | Path                                            | Purpose                      |
| ------------ | ----------------------------------------------- | ---------------------------- |
| GET/POST     | `/jobs/:id/design-versions`                     | List/create draft            |
| GET/PATCH    | `/jobs/:id/design-versions/:versionId`          | Detail/update                |
| POST         | `/jobs/:id/design-versions/:versionId/approve`  | Approve/review               |
| GET/POST     | `/jobs/:id/design-versions/:versionId/cameras`  | Design cameras               |
| PATCH/DELETE | `/design-cameras/:id`                           | Edit/remove                  |
| POST         | `/design-cameras/:id/coverage`                  | Compute coverage             |
| GET          | `/jobs/:id/design-versions/:versionId/coverage` | Results                      |
| GET          | `/coverage-standards`                           | Available standards/versions |
| POST         | `/jobs/:id/sizing-snapshots`                    | Save sizing snapshot         |
| GET          | `/jobs/:id/sizing-snapshots`                    | List snapshots               |
| GET/POST     | `/jobs/:id/bom`                                 | BOM lines                    |

Coverage response:

```json
{
  "id": "uuid",
  "state": "pass",
  "standard": { "key": "dori_2014", "version": 1, "label": "DORI 2014" },
  "purpose": "recognize",
  "thresholdPxPerM": 125,
  "result": {
    "hfovDeg": 87.5,
    "vfovDeg": 56.1,
    "coverageWidthM": 9.6,
    "pxPerM": 208.3
  },
  "assumptions": { "distanceM": 5, "sensor": "1/2.8\"", "focalLengthMm": 4 },
  "formulaVersion": "coverage-1",
  "computedAt": "2026-12-07T10:00:00Z"
}
```

### 5.6 Quotes

| Method       | Path                                        | Purpose                 |
| ------------ | ------------------------------------------- | ----------------------- |
| GET/POST     | `/jobs/:id/quotes`                          | List/create             |
| GET          | `/quotes/:id`                               | Quote detail            |
| POST         | `/quotes/:id/versions`                      | New draft version       |
| GET/PATCH    | `/quotes/:id/versions/:versionId`           | Draft edit              |
| POST         | `/quotes/:id/versions/:versionId/lines`     | Add line                |
| PATCH/DELETE | `/quote-lines/:id`                          | Edit/remove draft line  |
| POST         | `/quotes/:id/versions/:versionId/issue`     | Issue immutable version |
| POST         | `/quotes/:id/versions/:versionId/decisions` | Customer decision       |
| POST         | `/quotes/:id/versions/:versionId/pdf`       | Generate PDF            |
| GET          | `/quotes/:id/versions/:versionId/pdf`       | Signed download         |

Rules: server recalculates totals; issued version immutable; no payment status; tax state explicit.

### 5.7 Install, commission, handover, maintenance

| Method    | Path                                 | Purpose              |
| --------- | ------------------------------------ | -------------------- |
| GET/POST  | `/jobs/:id/install/tasks`            | Tasks                |
| PATCH     | `/install/tasks/:id`                 | Status/assignment    |
| GET/POST  | `/jobs/:id/install/deviations`       | Deviations           |
| POST      | `/install/deviations/:id/review`     | Approve/reject       |
| GET/POST  | `/jobs/:id/ip-allocations`           | IP plan              |
| GET/POST  | `/jobs/:id/commissioning-runs`       | Runs                 |
| GET/PATCH | `/commissioning-runs/:id`            | Run detail           |
| POST      | `/commissioning-runs/:id/results`    | Append test result   |
| POST      | `/commissioning-runs/:id/exceptions` | Exception            |
| POST      | `/commissioning-runs/:id/sign-off`   | Sign off             |
| POST      | `/jobs/:id/handover`                 | Create handover      |
| GET/POST  | `/jobs/:id/assets`                   | Assets               |
| GET/PATCH | `/assets/:id`                        | Asset detail         |
| GET       | `/assets/by-qr/:token`               | Authorized QR lookup |
| POST      | `/jobs/:id/handover/acceptance`      | Signature/acceptance |
| GET/POST  | `/maintenance/plans`                 | Plans                |
| GET/POST  | `/maintenance/visits`                | Visits               |
| PATCH     | `/maintenance/visits/:id`            | Update visit         |
| POST      | `/maintenance/visits/:id/findings`   | Findings             |

### 5.8 Equipment

| Method | Path                                      | Purpose           |
| ------ | ----------------------------------------- | ----------------- |
| GET    | `/equipment/search?q=&filters=`           | Search            |
| GET    | `/equipment/models/:id`                   | Model detail      |
| GET    | `/equipment/models/:id/sources`           | Sources           |
| GET    | `/equipment/catalogue/version`            | Active version    |
| GET    | `/equipment/catalogue/delta?fromVersion=` | Delta             |
| POST   | `/equipment/corrections`                  | Submit correction |
| GET    | `/admin/equipment/imports`                | Import runs       |
| POST   | `/admin/equipment/imports`                | Start import      |
| POST   | `/admin/equipment/imports/:id/publish`    | Publish           |
| POST   | `/admin/equipment/imports/:id/rollback`   | Rollback          |
| GET    | `/admin/equipment/corrections`            | Review queue      |
| PATCH  | `/admin/equipment/corrections/:id`        | Accept/reject     |

Search response includes `matchReason`, `verificationState`, `missingFields`, `sourceCount`, `lastVerifiedAt`. Never
invent specs.

### 5.9 Files and reports

| Method | Path                    | Purpose                                  |
| ------ | ----------------------- | ---------------------------------------- |
| POST   | `/files/presign`        | Authorize upload; return short-lived URL |
| POST   | `/files/:id/finalize`   | Finalize/verify                          |
| GET    | `/files/:id/access`     | Short-lived download                     |
| DELETE | `/files/:id`            | Policy-permitted delete                  |
| POST   | `/jobs/:id/reports`     | Request report                           |
| GET    | `/reports/:id`          | Report metadata                          |
| GET    | `/reports/:id/download` | Signed download                          |

Upload flow:

1. Client sends name, MIME, size, SHA-256, intended link.
2. Server authorizes, validates type/size, creates `pending` file, returns URL.
3. Client uploads directly to private storage.
4. Client finalizes; server verifies metadata/hash and marks `available` (or `quarantined`).
5. Business mutation links the file.
6. Download checks authorization, then returns a short-lived signed URL.

### 5.10 Sync

| Method | Path                        | Purpose                  |
| ------ | --------------------------- | ------------------------ |
| POST   | `/sync/push`                | Batch operations         |
| GET    | `/sync/pull?cursor=&limit=` | Change feed              |
| GET    | `/sync/status`              | Device/server sync state |

See [sync protocol](sync-protocol.md).

### 5.11 Admin

| Method    | Path                        | Purpose               |
| --------- | --------------------------- | --------------------- |
| GET       | `/admin/organizations`      | List organizations    |
| GET/PATCH | `/admin/organizations/:id`  | Detail/status         |
| GET       | `/admin/users`              | Users                 |
| GET       | `/admin/devices`            | Devices               |
| POST      | `/admin/support-grants`     | Scoped support access |
| DELETE    | `/admin/support-grants/:id` | Revoke                |
| GET       | `/admin/audit`              | Audit query           |
| GET/POST  | `/admin/announcements`      | Announcements         |
| GET/POST  | `/admin/releases`           | Release metadata      |
| GET/PATCH | `/admin/feature-flags`      | Flags                 |

No payment endpoints.

### 5.12 Health

`GET /health/live`, `GET /health/ready` (outside `/v1`). Ready checks DB, storage, queue; no secrets in output.

---

## 6. Authorization matrix

| Action                    | Owner                              | Admin | Supervisor | Technician | Viewer |
| ------------------------- | ---------------------------------- | ----- | ---------- | ---------- | ------ |
| Organization settings     | ✅                                 | ✅    | —          | —          | —      |
| Invite/remove member      | ✅                                 | ✅    | —          | —          | —      |
| Create/edit customer/site | ✅                                 | ✅    | ✅         | ✅         | —      |
| Create job                | ✅                                 | ✅    | ✅         | ✅         | —      |
| Edit survey               | ✅                                 | ✅    | ✅         | ✅         | —      |
| Approve design            | ✅                                 | ✅    | ✅         | —          | —      |
| Issue quote               | ✅                                 | ✅    | ✅         | —          | —      |
| Record customer decision  | ✅                                 | ✅    | ✅         | ✅         | —      |
| Update install task       | ✅                                 | ✅    | ✅         | ✅         | —      |
| Sign off commissioning    | ✅                                 | ✅    | ✅         | —          | —      |
| Handover acceptance       | ✅                                 | ✅    | ✅         | ✅         | —      |
| Export customer report    | ✅                                 | ✅    | ✅         | —          | —      |
| View audit                | ✅                                 | ✅    | —          | —          | —      |
| Support grant             | Platform admin only, with approval | —     | —          | —          | —      |

Rules: deny by default; resource load checks organization; foreign IDs return 404; role changes invalidate sessions;
platform admin is separate from organization membership.

---

## 7. Rate limits (proposed)

| Area              | Limit                      |
| ----------------- | -------------------------- |
| Login             | 5/min/IP + account backoff |
| Refresh           | 30/min/device              |
| General API       | 120/min/user               |
| Search            | 60/min/user                |
| File access       | 60/min/user                |
| QR resolution     | 30/min/user                |
| Sync push         | 10/min/device              |
| Report generation | 5/hour/organization        |

429 includes `Retry-After`. Limits are configurable; Redis-backed when multiple instances exist.

---

## 8. Caching and ETags

- GET responses may include `ETag`; clients send `If-None-Match`.
- Catalogue version endpoint is cacheable; authenticated data is private.
- No customer data in shared caches/CDN.
- File downloads use signed URLs with short expiry; no public bucket.

---

## 9. Versioning and compatibility

- `/v1` stable; additive fields allowed.
- Removing/renaming fields requires a deprecation window and a new version or expand/contract.
- Mobile sends app/schema version; server may require a minimum.
- Offline clients get `full_resync_required` on incompatible cursors.
- Contract tests run in CI; generated client drift fails the build.

---

## 10. Security requirements

- TLS only; HSTS after verification.
- Input validation at every boundary; output encoding.
- Parameterized queries via Prisma.
- CSRF/Origin checks for cookie-based admin refresh.
- SSRF protection for any URL fetch; allowlist import sources; block private/link-local ranges.
- File type/size/content checks; private storage; safe download headers.
- Audit for privileged/material actions.
- No secrets/PII in logs.
- Rate limits and lockouts.
- Admin MFA/step-up.

---

## 11. Open items

- Exact OpenAPI/Zod bridge (ADR-0017).
- Whether ETags are implemented in MVP.
- Cursor signing/key rotation.
- Rate-limit values after pilot measurement.
- File malware scanning provider.
- Support-access grant API details (ADR-0018).
- Webhook contract for future payments (deferred).

**Status:** Contract outline only. No endpoint is implemented.
