# App Architecture

**Product:** CCTV Technician Assistant (working title)  
**Document:** System architecture and engineering blueprint  
**Version:** 0.1 - blueprint for review  
**Date:** 2026-12-07  
**Status:** Pre-code. All components, schemas, endpoints, and infrastructure are proposed or planned unless marked
DECIDED. Nothing is implemented.

---

## 1. Scope

This document defines the architecture for:

- An Android-first Expo/React Native field app.
- A limited installable iPhone PWA companion.
- A responsive React administration dashboard.
- A NestJS modular-monolith API.
- PostgreSQL as the system of record.
- Private object storage for evidence and generated documents.
- Local-first mobile persistence with an explicit outbox and conflict handling.
- A pilot deployment on Oracle Cloud Always Free.
- Extension seams for payments, native iOS, Site Agent, integrations, and AI that are **not implemented now**.

It also records the constraints that prevent treating the pilot as production-ready.

### 1.1 Architecture goals

1. Keep the **job file** coherent across every stage.
2. Make offline work safe, observable, and recoverable.
3. Enforce organization isolation and least privilege server-side.
4. Keep calculations, stage rules, and payment/entitlement state testable in pure domain code.
5. Preserve provenance and uncertainty for equipment and evidence.
6. Allow one small team to operate the pilot without premature microservices.
7. Make future payments and integrations additive, not a rewrite.
8. Keep sensitive files private and credentials out of the field app.
9. Support Amharic and English without forking the data model or UI architecture.
10. Be honest about platform, hosting, and compliance limits.

### 1.2 Architecture non-goals

- Microservices, event sourcing, or multi-region active-active.
- A second ORM, a second local database layer, or a second package manager.
- Storing camera/NVR passwords in the MVP.
- Live video streaming, recording, or a VMS control plane.
- Payment implementation.
- Native iOS implementation.
- Site Agent implementation.
- AI model integration.
- Public developer API or third-party marketplace.
- Guaranteed high availability on a free tier.

---

## 2. System context

```mermaid
flowchart LR
    Tech["Technician<br/>Android app"] -->|HTTPS REST| Edge["TLS reverse proxy"]
    Companion["Owner/technician<br/>iPhone PWA"] -->|HTTPS REST| Edge
    Admin["Platform admin<br/>React web"] -->|HTTPS REST| Edge

    Edge --> API["NestJS API"]
    API --> PG[("PostgreSQL<br/>system of record")]
    API --> Redis[("Redis<br/>queues/rate limits")]
    API --> Obj[("Private object storage<br/>evidence, PDFs, APKs")]
    Worker["Worker process<br/>PDF, imports, notifications"] --> PG
    Worker --> Obj
    Worker --> Redis

    Source["Pinned equipment source<br/>CC0 dataset"] -.->|controlled import| Worker
    API -.->|future adapter| Pay["Payment providers<br/>DEFERRED"]
    API -.->|future adapter| Msg["Email/SMS providers<br/>NOT SELECTED"]
    API -.->|future adapter| AI["Grounded AI<br/>DEFERRED"]
    Agent["Site Agent<br/>DEFERRED"] -.->|outbound only| Edge

    Backup["Encrypted off-instance backup"] -.->|restore test| PG
```

### 2.1 Trust boundaries

| Boundary                      | Trusted                         | Controls                                                                       |
| ----------------------------- | ------------------------------- | ------------------------------------------------------------------------------ |
| Mobile/PWA client             | Untrusted                       | TLS, short-lived tokens, server authorization, local sandbox, no secrets       |
| Admin browser                 | Untrusted                       | TLS, MFA, RBAC, CSRF protection, CSP, no provider secrets                      |
| API edge                      | Trusted with validation         | Rate limiting, request size limits, auth, schema validation, structured errors |
| API to database               | Trusted network segment         | Least-privilege DB role, encrypted connection, tenant-scoped queries           |
| API/worker to object storage  | Trusted with scoped credentials | Private bucket, short-lived signed URLs, content validation                    |
| Equipment import source       | Untrusted data                  | Pinned version, checksum, staging, validation, provenance, no code execution   |
| Site Agent (future)           | Conditional                     | Outbound-only, scoped credentials, signed jobs/results, revocation             |
| Payment/AI providers (future) | External                        | Adapters, redaction, signed webhooks, consent, no core coupling                |

---

## 3. Key decisions

| ID      | Decision                                                                        | Status                    | Notes                                                        |
| ------- | ------------------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------ |
| ARC-001 | Modular monolith first; no microservices                                        | PROPOSED                  | Boundaries inside one NestJS deployable                      |
| ARC-002 | pnpm workspace + Turborepo                                                      | PROPOSED                  | One package manager; cacheable tasks                         |
| ARC-003 | Expo SDK 58.1.1 / RN 0.88.1 / React 19.3.1 / Expo Router 58.0.34 / TypeScript 6 | PROPOSED, version-checked | Pin in lockfile; verify native compatibility before upgrades |
| ARC-004 | Android native app first; signed direct APK                                     | DECIDED                   | Play optional later                                          |
| ARC-005 | Separate React/Vite PWA companion for iPhone                                    | PROPOSED                  | Limited scope; avoid claiming native parity                  |
| ARC-006 | NestJS 12.6.x REST API with OpenAPI                                             | PROPOSED                  | Current official compatibility to be pinned                  |
| ARC-007 | PostgreSQL 18 and Prisma 7.10.1, one ORM                                        | PROPOSED                  | Migration-first; no second query layer                       |
| ARC-008 | Expo SQLite + typed repositories + Zod + outbox                                 | PROPOSED                  | No second local ORM                                          |
| ARC-009 | Job file is the central aggregate                                               | DECIDED                   | Stages, artifacts, evidence, history                         |
| ARC-010 | Server-authoritative authorization and entitlements                             | DECIDED                   | Offline cache bounded                                        |
| ARC-011 | Private object storage behind an S3-compatible adapter                          | PROPOSED                  | MinIO locally; OCI Object Storage pilot, subject to limits   |
| ARC-012 | Redis + BullMQ only for asynchronous work                                       | PROPOSED                  | PDFs, imports, scans, notifications                          |
| ARC-013 | Oracle Cloud Always Free for pilot only                                         | DECIDED                   | Production-compliance gate required                          |
| ARC-014 | Payments deferred; entitlement seam only                                        | DECIDED                   | No checkout or payment tables in current phase               |
| ARC-015 | No camera credentials stored in MVP                                             | PROPOSED                  | Future vault-backed design required                          |
| ARC-016 | English/Amharic in one data model; no RTL                                       | DECIDED                   | Typed translation resources                                  |
| ARC-017 | UTC timestamps; ETB money in integer minor units                                | PROPOSED                  | Exact decimal/integer arithmetic                             |
| ARC-018 | PDF generation engine requires a spike                                          | OPEN                      | Ethiopic shaping/embedding is a release gate                 |

---

## 4. Containers and components

### 4.1 Deployable applications

| Container                | Technology                                 | Responsibility                                                                 |
| ------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------ |
| `apps/mobile`            | Expo/React Native/TypeScript               | Android field client, local SQLite, outbox, camera/QR, offline PDF preview     |
| `apps/companion`         | React/Vite/TypeScript PWA                  | iPhone companion: job read/update, handover, asset lookup, maintenance updates |
| `apps/admin`             | React/Vite/TanStack/Tailwind               | Platform operations, catalogue QA, releases, audit                             |
| `apps/api`               | NestJS/TypeScript                          | REST API, auth, domain commands, sync, OpenAPI                                 |
| `apps/worker`            | NestJS worker process or shared code entry | PDF generation, imports, file scanning, notifications, scheduled maintenance   |
| `packages/domain`        | TypeScript                                 | Pure stage rules, calculators, state transitions, validation                   |
| `packages/contracts`     | TypeScript + Zod/OpenAPI                   | Request/response schemas, generated clients, shared enums                      |
| `packages/localization`  | TypeScript/JSON                            | `am` and `en` resources, typed keys                                            |
| `packages/design-tokens` | TypeScript/JSON                            | Color/type/spacing tokens shared where practical                               |
| `infra/`                 | Docker, Caddy, scripts                     | Local and Oracle deployment, backups, runbooks                                 |
| `apps/site-agent`        | Future                                     | Optional LAN agent; not implemented                                            |

### 4.2 API modules

```mermaid
flowchart TB
    subgraph API["NestJS modular monolith"]
      Auth["Auth & Sessions"]
      Users["Users & Profiles"]
      Orgs["Organizations & Memberships"]
      Devices["Device Installations"]
      Entitlements["Entitlements (seam)"]
      Jobs["Customers, Sites & Jobs"]
      Survey["Survey"]
      Design["Design & Coverage"]
      Sizing["Calculators & Snapshots"]
      Quotes["Quotes & Approvals"]
      Field["Install & Commission"]
      Assets["Assets & Handover"]
      Maint["Maintenance"]
      Equip["Equipment Catalogue"]
      Files["Files & Attachments"]
      Sync["Sync"]
      Reports["Reports"]
      Notify["Notifications"]
      Admin["Admin & Audit"]
      Health["Health & Observability"]
    end

    Jobs --> Survey
    Survey --> Design
    Design --> Sizing
    Design --> Quotes
    Quotes --> Field
    Field --> Assets
    Assets --> Maint
    Files --- Jobs
    Sync --- Jobs
    Reports --- Jobs
    Entitlements --- Auth
```

### 4.3 Module rules

- Controllers handle HTTP only: auth, validation, mapping, status codes.
- Application services execute use cases and transactions.
- Domain functions in `packages/domain` hold pure rules: stage gates, coverage, money, test validity, conflict policy.
- Repositories own Prisma access and enforce organization scoping; no controller imports Prisma.
- Cross-module writes go through application services/interfaces, not another module's repository.
- Audit events are emitted in the same transaction as material mutations.
- Files are linked by ID after upload; business modules never accept arbitrary storage keys from clients.
- External systems sit behind adapters; no vendor SDK calls from domain code.
- No payment, AI, or Site Agent code is scaffolded until the corresponding phase is approved.

---

## 5. Repository topology

```
/
  apps/
    mobile/                  Expo Android field app
    companion/               React PWA for iPhone companion scope
    admin/                   React admin dashboard
    api/                     NestJS REST API and worker entry
    site-agent/              future; not created
  packages/
    contracts/               Zod schemas, API types, generated client
    domain/                  pure rules and calculations
    localization/            am/en resources and formatting helpers
    design-tokens/           shared token source
    config/                  eslint, tsconfig, test presets
  infra/
    compose/                 local PostgreSQL, Redis, MinIO
    oracle/                  pilot deployment, Caddy, backup scripts
    migrations/              deployment/migration runbook
  docs/
  scripts/
  .github/workflows/          CI when repository hosting is confirmed
  turbo.json
  pnpm-workspace.yaml
  package.json
```

### 5.1 Package boundaries

- `mobile` and `companion` do not import each other's UI.
- `admin` and `companion` may share contracts, localization, and tokens, not page components.
- `api` imports `domain` and `contracts`; it must not import app code.
- `domain` has no React Native, browser, database, or Node-only dependency.
- `localization` has no UI dependency.
- `contracts` is framework-neutral except for runtime schema validation.
- No `packages/ui` until a genuinely shared component exists across two platforms.
- TypeScript project references or workspace packages enforce dependency direction.

### 5.2 Toolchain

- Node.js LTS; exact version pinned in `.nvmrc` and CI.
- pnpm; exact version pinned in `packageManager`.
- Turborepo for task orchestration.
- TypeScript strict mode.
- ESLint + Prettier; no formatting debates in review.
- Vitest for unit/integration; Playwright for web/admin; Maestro for mobile flows.
- Docker Compose for local dependencies.
- OpenAPI generated from the API contract source of truth.
- No dependency upgrade without compatibility verification and lockfile review.

---

## 6. Domain model

### 6.1 Core aggregate

A **Job** is the central field-work aggregate. It has:

- Organization, customer, site, type, reference, status.
- Current stage and append-only stage events.
- Version for optimistic concurrency and sync conflict detection.
- Assignments and audit events.
- Linked survey, design, quote versions, installation tasks, commissioning runs, assets, maintenance records,
  attachments, and reports.

A job may be a survey-only, installation, service, or maintenance job. Future grouping across phases uses
`project_group_id`; it must not create a second source of truth.

### 6.2 Stage state machine

```
lead -> survey -> design -> quote -> install -> commission -> handover -> maintain
  |        |         |        |         |          |            |
  +--------+---------+--------+---------+----------+------------+--> archived
```

- Transitions are commands, not arbitrary status writes.
- A transition validates role, current version, gate requirements, and job type.
- Exceptions create `stage_exceptions` records; they do not fake missing evidence.
- A job can branch to a service/maintenance path only through an explicit transition.
- Reopening a completed stage requires an authorized reason and creates a new event; it does not erase the prior
  completion.
- The server is authoritative; an offline transition is provisional until acknowledged.

### 6.3 Core entities

| Domain            | Entities                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Identity          | `users`, `auth_identities`, `refresh_tokens`, `device_installations`, `device_challenges`, `mfa_credentials`, `password_reset_tokens` |
| Organization      | `organizations`, `organization_memberships`, `invitations`, `entitlement_snapshots`                                                   |
| Customer/site/job | `customers`, `customer_contacts`, `sites`, `jobs`, `job_assignments`, `job_stage_events`, `stage_exceptions`, `job_comments`          |
| Survey            | `surveys`, `survey_camera_positions`, `survey_photos`                                                                                 |
| Design            | `design_versions`, `design_cameras`, `coverage_results`, `assumption_sets`                                                            |
| Sizing            | `sizing_snapshots`                                                                                                                    |
| Bill of materials | `bom_lines`                                                                                                                           |
| Quote             | `quotes`, `quote_versions`, `quote_lines`, `quote_decisions`                                                                          |
| Install           | `install_tasks`, `install_deviations`, `ip_allocations`                                                                               |
| Commission        | `commissioning_runs`, `commissioning_tests`, `test_results`, `test_exceptions`                                                        |
| Assets/handover   | `assets`, `asset_events`, `handover_acceptances`, `report_exports`                                                                    |
| Maintenance       | `maintenance_plans`, `maintenance_visits`, `maintenance_findings`                                                                     |
| Equipment         | `brands`, `equipment_models`, `model_aliases`, `model_sources`, `verification_records`, `import_runs`, `correction_requests`          |
| Files/audit       | `files`, `file_links`, `audit_events`, `change_log`, `idempotency_keys`                                                               |
| Operations        | `feature_flags`, `announcements`, `release_metadata`, `job_queue_metadata`                                                            |

### 6.4 Subset ERD

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERSHIPS : has
  USERS ||--o{ ORGANIZATION_MEMBERSHIPS : joins
  ORGANIZATIONS ||--o{ CUSTOMERS : owns
  CUSTOMERS ||--o{ SITES : has
  SITES ||--o{ JOBS : hosts
  ORGANIZATIONS ||--o{ JOBS : owns
  JOBS ||--o{ JOB_STAGE_EVENTS : records
  JOBS ||--o| SURVEYS : captures
  JOBS ||--o{ DESIGN_VERSIONS : designs
  DESIGN_VERSIONS ||--o{ DESIGN_CAMERAS : contains
  DESIGN_CAMERAS ||--o{ COVERAGE_RESULTS : calculates
  DESIGN_VERSIONS ||--o{ BOM_LINES : produces
  JOBS ||--o{ QUOTES : prices
  QUOTES ||--o{ QUOTE_VERSIONS : versions
  QUOTE_VERSIONS ||--o{ QUOTE_LINES : contains
  JOBS ||--o{ INSTALL_TASKS : executes
  JOBS ||--o{ COMMISSIONING_RUNS : verifies
  COMMISSIONING_RUNS ||--o{ TEST_RESULTS : records
  JOBS ||--o{ ASSETS : creates
  ASSETS ||--o{ ASSET_EVENTS : history
  ASSETS ||--o{ MAINTENANCE_VISITS : services
  JOBS ||--o{ FILES : attaches
  USERS ||--o{ DEVICE_INSTALLATIONS : registers
```

### 6.5 Data conventions

| Concern      | Decision                                                                                                                                                               |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primary keys | UUID. Prefer UUIDv7 for index locality if supported end-to-end; validate Prisma/PostgreSQL generation in Phase 0. Never expose sequential IDs as authorization tokens. |
| Tenant key   | `organization_id` on every organization-owned table, indexed and enforced by application repository scope.                                                             |
| Timestamps   | `timestamptz`, stored UTC; server-set `created_at`/`updated_at`; client time kept only as metadata where needed.                                                       |
| Money        | `amount_minor BIGINT` + `currency CHAR(3)`; ETB has two decimal minor units in display; no binary floats.                                                              |
| Measurements | `numeric` value + unit enum; calculations use a shared decimal-safe library or documented precision.                                                                   |
| Versions     | Integer `version` per mutable aggregate/entity, used for optimistic concurrency and sync.                                                                              |
| JSONB        | Only for flexible survey answers, assumptions, provider payload snapshots, and non-primary spec data. Core query/filter fields are typed columns.                      |
| Deletes      | Evidence, audit, issued quotes, approvals, and test results are not hard-deleted. Use archive/soft-delete with retention policy for operational records.               |
| Files        | Object key is server-generated; metadata stored in PostgreSQL; access is always authorized.                                                                            |
| Audit        | Append-only, immutable to application users; retention and export policy approved.                                                                                     |
| Search       | PostgreSQL full-text/trigram for equipment MVP; revisit only with measured need.                                                                                       |

### 6.6 Integrity rules

- A job's customer, site, and organization must be consistent; sites belong to the same organization.
- An asset created at handover must reference the job and design/quote version that produced it.
- Quote money totals are recalculated server-side; client totals are never trusted.
- A test result cannot be deleted; retests append.
- An issued quote version is immutable.
- A stage event references the previous and next stage; illegal transitions are rejected.
- A file link cannot cross organization boundaries.
- Equipment model aliases are unique within a normalized source scope.
- Unique constraints cover provider/idempotency references when payments resume.

### 6.7 Indexing baseline

- `jobs (organization_id, updated_at desc)`, `jobs (organization_id, current_stage)`,
  `jobs (organization_id, assignee_id)`.
- `job_stage_events (job_id, occurred_at)`.
- `quote_versions (quote_id, version)`.
- `test_results (commissioning_run_id, created_at)`.
- `assets (organization_id, site_id)`, `assets (qr_token)` unique.
- `files (organization_id, created_at)`.
- `change_log (organization_id, sequence)`.
- `equipment_models` trigram indexes on searchable brand/model/aliases; filter columns indexed selectively.
- `audit_events (organization_id, created_at)`, `(actor_id, created_at)`.

Indexes must be justified by query patterns and checked with `EXPLAIN`; no speculative index sprawl.

---

## 7. API architecture

### 7.1 Style

- REST over HTTPS, versioned under `/v1`.
- OpenAPI 3.1 generated from the contract source of truth.
- JSON request/response except file upload/download.
- Consistent DTO validation, pagination, error shape, auth, rate limits, and audit.
- Domain commands for workflows; generic CRUD for simple reference data.
- No endpoint accepts raw SQL, arbitrary storage keys, or arbitrary organization IDs without authorization.

### 7.2 Error shape

Use `application/problem+json` with a stable application code:

```json
{
  "type": "https://api.example.invalid/problems/stage-gate",
  "title": "Stage gate is incomplete",
  "status": 409,
  "code": "JOB_STAGE_GATE_INCOMPLETE",
  "detail": "Three required survey fields are missing.",
  "errors": [{ "field": "survey.cameraPositions[2].purpose", "code": "REQUIRED", "message": "Select a purpose." }],
  "traceId": "..."
}
```

- Do not expose stack traces, SQL, secrets, or other tenants' existence.
- Validation errors identify field paths usable by the mobile form.
- Localized user copy is generated from stable codes on the client where practical; the API does not become the
  translation system.
- Log correlation uses `traceId`, not PII.

### 7.3 Pagination, filtering, and concurrency

- Cursor pagination for lists; no offset pagination for large/changeable sets.
- Explicit filter/sort allowlist; unknown filters are rejected.
- Sensitive searches are rate-limited.
- Mutable resource responses include `version`.
- Updates require `baseVersion`; mismatches return `409` with current server version and a conflict code.
- `Idempotency-Key` is required for offline command replay and all future payment mutations.
- Idempotency records store actor, route, request hash, response status/body hash, and expiry. Reuse with a different
  payload returns `409`.

### 7.4 Endpoint map

| Area          | Representative endpoints                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Auth          | `POST /v1/auth/register`, `/login`, `/refresh`, `/logout`, `/password/forgot`, `/password/reset`; `POST /v1/auth/mfa/enroll`, `/verify` |
| Me            | `GET/PATCH /v1/me`; `GET/PATCH /v1/me/preferences`                                                                                      |
| Organizations | `POST/GET/PATCH /v1/organizations`; members, invitations, seats                                                                         |
| Devices       | `POST /v1/devices/register`, `/challenge`; `GET /v1/devices`; `DELETE /v1/devices/:id`                                                  |
| Entitlements  | `GET /v1/entitlements/current`; admin pilot provisioning endpoint                                                                       |
| Customers     | `GET/POST /v1/customers`; `GET/PATCH /v1/customers/:id`                                                                                 |
| Sites         | `GET/POST /v1/sites`; `GET/PATCH /v1/sites/:id`                                                                                         |
| Jobs          | `GET/POST /v1/jobs`; `GET/PATCH /v1/jobs/:id`; `POST /v1/jobs/:id/stage-transitions`; comments, assignments, activity                   |
| Survey        | `GET/PUT /v1/jobs/:id/survey`; camera positions; survey photos are file links                                                           |
| Design        | `GET/POST /v1/jobs/:id/design-versions`; cameras; coverage results; assumptions                                                         |
| Calculators   | `POST /v1/jobs/:id/sizing-snapshots`; standards metadata endpoint                                                                       |
| Quotes        | `POST /v1/jobs/:id/quotes`; versions; lines; issue; decisions; PDF request                                                              |
| Install       | tasks, status transitions, deviations, IP allocations                                                                                   |
| Commission    | commissioning runs, test results, exceptions, sign-off                                                                                  |
| Handover      | `POST /v1/jobs/:id/handover`; assets, QR token resolution, acceptance                                                                   |
| Maintenance   | plans, visits, findings                                                                                                                 |
| Equipment     | `GET /v1/equipment/search`, `/models/:id`, `/models/:id/sources`; `POST /v1/equipment/corrections`; admin imports                       |
| Files         | `POST /v1/files/presign`, `/finalize`; `GET /v1/files/:id/access`; `DELETE` only where policy allows                                    |
| Sync          | `POST /v1/sync/push`; `GET /v1/sync/pull`; `GET /v1/sync/status`                                                                        |
| Reports       | `POST /v1/jobs/:id/reports`; `GET /v1/reports/:id`; signed download                                                                     |
| Admin         | organizations, users, devices, equipment imports/corrections, releases, announcements, audit, flags                                     |
| Health        | `/health/live`, `/health/ready` (outside `/v1`)                                                                                         |

Admin payment endpoints are intentionally absent.

### 7.5 Contract strategy

- `packages/contracts` defines request/response schemas and shared enums.
- Zod is the proposed runtime schema system because the mobile client already needs it.
- OpenAPI is generated from the same definitions; the exact NestJS/OpenAPI bridge is selected and verified in a Phase 0
  spike.
- If a mature shared-Zod bridge is not viable, use NestJS DTOs with generated OpenAPI and keep mobile Zod schemas
  generated from OpenAPI. Do not maintain two hand-written sources of truth.
- Generated clients are committed or built reproducibly; CI checks for drift.
- Breaking changes require a new version or an expand/contract migration path.

### 7.6 File endpoints

1. Client requests presigned upload with file name, MIME, size, SHA-256, and intended link.
2. Server authorizes, validates type/size, creates a pending file record, returns a short-lived upload URL.
3. Client uploads directly to private storage.
4. Client calls finalize; server verifies object metadata/hash where possible, runs/queues malware scanning if enabled,
   and marks available.
5. Business mutation links the file by ID.
6. Download uses a short-lived signed URL after an authorization check; no public buckets.

---

## 8. Authentication and authorization

### 8.1 Authentication

Proposed baseline:

- Email + password for MVP. Phone number is contact data, not a login factor until an SMS provider is approved.
- Argon2id password hashing with maintained parameters.
- Access JWT, short-lived (proposed 15 minutes), with `sub`, `session_id`, `device_id`, `org_id` context, issued-at,
  expiry, and key ID.
- Opaque refresh token, rotating on every use, stored hashed in PostgreSQL; token family revocation on reuse detection.
- Mobile refresh token in SecureStore/Keychain-backed storage.
- Admin refresh token in a Secure, HttpOnly, SameSite cookie; access token in memory; CSRF/Origin checks on refresh.
- Device registration challenge binds a session/device installation to the account.
- Logout revokes the session; device revoke invalidates all associated refresh tokens.
- Admin MFA (TOTP proposed) before production; step-up authentication for high-risk actions.
- Password reset and invitation delivery require an email/SMS provider that is not yet selected. Pilot onboarding may be
  admin-assisted; no fake "email sent" state.

### 8.2 Device identity

The specification requires a generated key pair and backend challenge/response. The exact React Native crypto capability
must be proven in Phase 0.

Proposed flow:

1. App generates or provisions a high-entropy installation secret/key.
2. Stores it in platform secure storage.
3. Registers public key or keyed identity with the backend.
4. Backend issues a one-time challenge.
5. App signs/HMACs the challenge with the installation key.
6. Backend verifies and binds the device installation to the session.
7. Device list shows name, platform, app version, last seen, and revocation.

Rules:

- Do not use MAC address or IP as device identity.
- Do not claim hardware-backed attestation unless the exact device/API supports it.
- If asymmetric key generation is not reliably available in the chosen Expo stack, use an opaque high-entropy device
  secret with challenge-response and record the limitation in an ADR. Do not fake a key pair.
- Play Integrity / App Attest are optional later, not MVP promises.

### 8.3 Authorization

- Deny by default.
- Every request resolves actor, active organization, membership, role, and entitlement.
- Resource load checks `organization_id` before returning data.
- Policy functions cover actions such as `job.update`, `quote.issue`, `quote.approve`, `commission.signoff`,
  `asset.export`, `admin.audit.read`.
- Router-level and service-level checks both exist for high-risk actions; tests cover direct API calls, not just hidden
  buttons.
- Role changes and device revocations invalidate or shorten sessions as appropriate.
- Platform admin access is separate from organization membership and requires MFA.
- Cross-tenant access returns a not-found response to avoid enumeration.

### 8.4 Session and rate limits

- Per-IP and per-account login throttling with exponential backoff.
- Per-device and per-user API rate limits.
- Stricter limits on auth, search, file access, exports, and QR resolution.
- Redis-backed limits when multiple instances exist; a single-instance in-memory limiter is not sufficient for
  production scale.
- Suspicious login/device events recorded and surfaced.

---

## 9. Offline and synchronization architecture

### 9.1 Principles

1. The local database is a working copy, not an independent source of truth.
2. Every local mutation is a named domain operation with validation.
3. A durable outbox survives app termination.
4. Server acknowledgements are per operation and idempotent.
5. Conflicts are explicit and entity-specific.
6. Evidence and audit events are append-only.
7. Entitlement caching is bounded and server-authoritative.
8. The app never reports "synced" without an acknowledgement.

### 9.2 Local schema

| Table                                            | Purpose                                                       |
| ------------------------------------------------ | ------------------------------------------------------------- |
| `local_jobs`, `local_customers`, `local_sites`   | Cached working set and job summaries                          |
| `local_surveys`, `local_designs`, `local_quotes` | Editable local documents                                      |
| `local_assets`, `local_tests`, `local_tasks`     | Field records                                                 |
| `local_equipment`                                | Downloaded catalogue subset                                   |
| `outbox_operations`                              | Durable command queue                                         |
| `outbox_attachments`                             | Local files waiting for upload                                |
| `sync_cursors`                                   | Per-scope opaque server cursor                                |
| `sync_conflicts`                                 | Unresolved conflicts and both versions                        |
| `local_settings`                                 | Language, units, device identity references, last server time |
| `entitlement_cache`                              | Signed/cached entitlement snapshot and grace window           |

Each synced entity has:

- `id` (UUID, generated locally and accepted by server).
- `organization_id`.
- `version` (server version).
- `local_updated_at`.
- `sync_state`: `local_only | pending | syncing | synced | failed | conflict`.
- `deleted_at` tombstone where applicable.

### 9.3 Outbox operation

```json
{
  "opId": "uuid",
  "type": "survey.update",
  "entityId": "uuid",
  "baseVersion": 7,
  "dependsOn": ["uuid"],
  "payload": {},
  "createdAt": "2026-12-07T10:00:00Z",
  "attempts": 0,
  "nextAttemptAt": null,
  "lastError": null
}
```

Rules:

- Operation types are explicit commands, not raw table writes.
- `opId` doubles as the idempotency key.
- `dependsOn` prevents a quote issue from syncing before its lines.
- `baseVersion` is the version the client edited.
- Payloads are validated locally and again on the server.
- A failed operation remains visible; it is never silently dropped.
- Retry uses exponential backoff with jitter. Authentication/validation failures stop retry and require user action.
- The queue is ordered per entity where required, but independent entities may sync in parallel.

### 9.4 Push protocol

`POST /v1/sync/push`

```json
{
  "deviceId": "uuid",
  "clientTime": "2026-12-07T10:00:00Z",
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

Response per operation:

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
    }
  ],
  "serverTime": "2026-12-07T10:00:02Z"
}
```

- Batch size: proposed 50 operations.
- Per-operation transaction: a malformed operation does not roll back independent successful operations.
- Dependency failure returns `blocked` and keeps the dependent op pending.
- The server records the idempotency result and returns the same outcome on replay.
- A server-version conflict returns current state for the conflict UI.
- The server may reject an operation with `requires_online_review` for high-risk changes.

### 9.5 Pull protocol

`GET /v1/sync/pull?cursor=...&limit=...`

- The cursor is opaque and scoped to the organization/device.
- The server reads from `change_log`, ordered by a monotonic sequence.
- Only changes visible to the authenticated organization and role are returned.
- Each page contains changed entity snapshots or minimal references plus tombstones.
- Client applies changes only if the local record is synced; otherwise it creates a conflict record.
- If the cursor is expired, schema-incompatible, or too old, the server returns `full_resync_required`.
- Full resync downloads the authorized working set, not the entire platform.
- A pull does not mutate local unsynced work.

### 9.6 Conflict policy

| Entity/operation         | Policy                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------ |
| Stage transition         | Server-version conflict; manual resolution/review. No blind overwrite.                     |
| Issued quote/version     | Immutable; conflict creates a new draft revision, never edits issued data.                 |
| Quote draft lines        | Field-level base-version conflict; manual merge for amount, quantity, or tax.              |
| Survey answers           | Section-level conflict; independent sections may merge; same-field changes require review. |
| Customer/site metadata   | Field-level merge where independent; same-field conflict manual.                           |
| Install task status      | Manual conflict with both status histories preserved; blockers never silently closed.      |
| Test result              | Append-only; both results retained.                                                        |
| Evidence/photo/signature | Append-only; deduplicate by hash; never dropped.                                           |
| Asset creation           | Idempotent by client UUID and job/item key; duplicate prevented.                           |
| Entitlement              | Server wins; stale local cache triggers reverification before protected action.            |

No generic last-write-wins for money, gates, approvals, signatures, or evidence.

### 9.7 Attachments

- Capture locally; compute SHA-256; record dimensions/MIME/size.
- Queue upload independently from metadata.
- Request presigned URL, upload, finalize, then link.
- Resume/replace a partial upload using a new URL; never reuse an expired URL.
- Compress a display copy; retain original according to policy and storage budget.
- Strip unnecessary EXIF/location by default; retain only with consent and a defined purpose.
- Server validates MIME by content, limits size/count, and stores privately.
- Upload failure does not delete the local original until the server acknowledges and policy allows cleanup.
- Files with unknown malware state are not served to other users until validated where scanning is enabled.

### 9.8 Entitlement cache

- Backend issues the authoritative entitlement state.
- For offline use, the client caches a signed snapshot with `features`, `seats`, `issued_at`, `expires_at`, and
  `grace_until`.
- The app verifies the signature/public key and displays stale status.
- On reconnect, the client refreshes entitlement before protected sync or exports.
- A revoked/suspended organization loses protected access after policy limits, but local evidence is not destroyed.
- Exact grace duration is OPEN and must be owner-approved.
- No offline cache can permanently unlock a terminated subscription.

### 9.9 Sync UX contract

The client exposes:

- Last successful sync time.
- Count and size of pending operations/uploads.
- Per-item status and error.
- Conflict list with side-by-side resolution.
- Manual retry and "sync only on Wi-Fi" option (if implemented).
- Storage pressure warning before unsynced evidence is affected.

### 9.10 Sync failure cases to test

- Airplane mode.
- Captive portal.
- High latency/timeouts.
- 401/expired refresh.
- 409 version conflict.
- 422 validation error.
- 429 rate limit.
- 500/503 server error.
- Duplicate operation delivery.
- App termination between upload and finalize.
- Clock skew.
- Duplicate local IDs (should be impossible).
- Cursor expiry/full resync.
- Storage full.
- Device revocation during offline work.

---

## 10. Equipment intelligence architecture

### 10.1 Source policy

- Upstream: `https://github.com/ch-bas/cctv-camera-database` (CC0 per prior research; verify licence and current schema
  at import).
- Pin a commit/tag and checksum every import. Never import from a moving branch without recording it.
- Do not hardcode historical record counts or claim complete market coverage.
- Do not redistribute manuals, images, or other assets without verified rights.
- Treat upstream data as untrusted input.

### 10.2 Pipeline

```
Fetch pinned source -> checksum -> raw staging -> schema validation
  -> normalize brands/models/fields -> deduplicate -> provenance
  -> quarantine/report -> curator review -> publish version
  -> generate search index -> publish delta to clients
```

- `import_runs` records source version, checksum, counts, errors, warnings, actor, duration, and publish status.
- Raw records are retained separately from normalized entities.
- Normalization maps aliases, units, connectivity, PoE, resolution, and device type without inventing missing values.
- Validation checks required identity fields, value ranges, unit sanity, duplicate model keys, and unsupported enums.
- A failed import does not partially publish.
- Re-import is idempotent by source key/version.
- Admin review handles conflicts.
- Field provenance shows source and verification where available; otherwise "Not supplied".
- Client cache is versioned and supports delta updates.

### 10.3 Search

- PostgreSQL full-text and trigram search for the seeded catalogue.
- Rank exact model, prefix, alias, and fuzzy candidates separately; never hide ambiguity.
- Filter only on indexed, normalized fields.
- Return scores/reasons for ranked candidates, not just a list.
- Log search misses in aggregate (without customer data) to improve aliases.
- No external search service until measured volume justifies it.

### 10.4 Identification

- QR/barcode and asset labels are the reliable path.
- OCR is constrained by platform support; ML Kit text recognition does not support Ethiopic. Do not claim Amharic label
  OCR.
- OCR extracts Latin model/serial/MAC text where legible; all results require confidence and human confirmation.
- Manual entry fallback is always available.
- Candidate resolution uses aliases and model normalization, not guesses.
- User corrections enter a review queue; unverified corrections never become canonical silently.

### 10.5 Compatibility

Compatibility is a rules/evidence service, not a boolean.

- Inputs: camera, recorder, switch, codec, resolution, channels, bandwidth, PoE, protocol, storage, audio/PTZ.
- Output: `documented_compatible | likely_compatible_test_required | known_limitation | insufficient_data`.
- Each result stores rule ID/version, evidence source, explanation, and required test.
- A protocol checkbox alone is not sufficient.
- Community reports are labelled and not promoted to documented compatibility without review.

---

## 11. Calculators and coverage engine

### 11.1 Shared pure domain

Calculators live in `packages/domain` and are executed:

- On the mobile/PWA client for offline responsiveness.
- On the server when saving/validating a snapshot and when generating reports.

The same code/version is used to prevent client/server drift.

### 11.2 Coverage

- Inputs: sensor dimensions, resolution, focal length, target distance, mounting height, purpose, standard edition.
- Outputs: HFOV, VFOV, coverage width, px/m, result state, formula version, assumptions, source references.
- Standards configuration is versioned and returned by the API; the UI does not hardcode thresholds.
- DORI 2014 and IEC 62676-4:2025 are separate labelled configurations.
- Exact IEC definitions and licensing must be verified before displaying production thresholds. Do not reproduce a paid
  standard.
- A result is an estimate; lighting, angle, compression, motion, and obstructions are visible caveats.
- Store the input snapshot, formula version, standard version, output, and timestamp with the design.

### 11.3 Sizing

- Storage, bandwidth, PoE, UPS, cable/material, and lens/FOV calculations use the formulas in
  [requirements](../01-product/app-requirements.md).
- Defaults for overhead/headroom are visible assumptions, not hidden constants.
- Server recomputes submitted snapshots and rejects tampered results.
- Snapshots are immutable; edits create revisions.
- Quote lines link to a snapshot/version where relevant.

### 11.4 Numeric rules

- Money: integer minor units; exact totals; rounding rule documented and tested.
- Measurements: numeric with unit; conversions tested at boundaries.
- Reject NaN, infinity, negative where invalid, and unreasonable bounds.
- Show the unit next to every result.
- Unit labels localize; numeric values do not get translated into words in tables.

---

## 12. Reporting architecture

### 12.1 Generation

1. User requests a report for a job/version/language.
2. API authorizes, creates a report job, and enqueues generation.
3. Worker renders HTML/template with immutable job/quote/test snapshots.
4. PDF engine embeds fonts and generates the document.
5. Worker stores the file privately and records hash, size, language, version, and source versions.
6. User receives a signed download/preview link; the report is listed in job history.

### 12.2 Engine

**OPEN, release-blocking spike.** Requirements:

- Ethiopic glyph shaping and font embedding.
- Correct line breaking and mixed Latin/Amharic text.
- Selectable text and bookmarks where feasible.
- Page headers/footers and signatures.
- Reasonable performance on ARM64 Oracle.
- Deterministic output for a given input/version.

Candidate approaches (not selected): headless Chromium/Playwright HTML-to-PDF, WeasyPrint, or a Node PDF library with a
verified Ethiopic font pipeline. Do not choose based on a blog claim; test real reports on real devices and printers.

### 12.3 Templates

- Server-owned versioned templates; no arbitrary customer HTML.
- Escape all user content.
- Internal cost/margin and credentials are excluded by field allowlist, not hidden with CSS.
- A generated report is immutable; regenerating creates a new version.
- Language is selected per report, not forced to the user's current UI language.

### 12.4 Storage and access

- PDFs, photos, and evidence live in private object storage.
- Download links are short-lived and authorized.
- Report hashes and source versions are stored for traceability.
- Retention/deletion follows the approved policy; evidence linked to disputes may be retained.

---

## 13. Admin application

- React/Vite/TanStack Router/Query/Tailwind.
- Served as static assets behind the same reverse proxy.
- Uses the API with admin-scoped tokens; never receives database or object-storage credentials.
- MFA and step-up for sensitive actions.
- Tables with server-side pagination/filtering and allowlisted sorting.
- Field-level provenance/diff viewer for equipment corrections.
- Audit log is read-only and export-controlled.
- No payment screens in the current phase.
- Environment label prevents accidental production actions.
- Destructive actions require confirmation, reason, and audit.
- CSP, no inline script where practical, secure headers, dependency scanning.

Admin and customer job workflows are separate. If platform support needs to view a job, it must be a narrowly scoped,
audited support capability, not a default superuser browse.

---

## 14. Platform architecture

### 14.1 Android

- Expo development/preview/production build profiles.
- Signed APK for approved direct distribution.
- Application ID, version code, version name, runtime version, and signing key controlled.
- Release metadata includes URL, SHA-256 checksum, notes, minimum version, and rollback version.
- APK download served over HTTPS from private/controlled storage.
- In-app update prompt uses a signed/verified manifest; do not auto-install silently.
- Expo Updates may deliver JS-only fixes within the compatible runtime; native changes require a new APK.
- Minimum supported version enforced server-side.
- Physical device testing for camera, secure storage, offline, notifications, and install/update.

### 14.2 iPhone PWA companion

**Decision context:** Native iOS is deferred. The PWA is a companion, not equal native parity.

**Proposed implementation:** separate `apps/companion` React/Vite PWA with:

- Sign-in and organization access.
- Job list/detail and handover viewing.
- Maintenance visit updates.
- Asset lookup by URL/QR.
- Report viewing/download.
- Limited offline cache via IndexedDB and service worker.

Explicit limitations:

- No guaranteed background sync.
- No native camera/QR parity; browser support varies.
- No ONVIF/multicast LAN discovery.
- No native push guarantee.
- No offline SQLite parity with Android.
- No native iOS App Store distribution claim.
- No purchase UI.

The PWA must state unsupported actions rather than failing silently. Test on current iOS Safari, home-screen install,
storage pressure, and sign-out.

Alternative considered: Expo web export of the mobile app. A spike may compare it with the separate companion. The
decision must be recorded in an ADR before implementation.

### 14.3 Versioning

- API `/v1`; additive changes preferred.
- Mobile app semantic version + build number; runtime version for OTA compatibility.
- Report template version.
- Calculation/formula version.
- Equipment dataset version.
- Survey/commissioning template version.
- Translation resource version.
- Minimum client version policy server-enforced.

---

## 15. Commercial seam: payments deferred

**No payment feature is in the current release.** This section preserves the architecture required by the specification
without pretending it exists.

### 15.1 Current entitlement seam

- Organizations have an entitlement state and seat allowance.
- Pilot entitlements are provisioned by an authorized platform admin, with an audit record.
- No price, checkout, receipt, or purchase messaging is displayed.
- `EntitlementService` exposes feature checks and a signed offline snapshot.
- Payment-specific tables and endpoints are not created yet.

### 15.2 Future adapter boundary

When approved, payments must sit behind:

- `PaymentProvider` interface: initialize, verify, webhook parse/verify, refund/reversal, reconciliation.
- Manual verification workflow with evidence and reviewer audit.
- Central money/currency validation.
- Idempotency and provider-reference uniqueness.
- Subscription lifecycle service that activates/extensions exactly once.
- Platform/storefront capability policy.

### 15.3 Future state machine (not implemented)

```
created -> pending_provider -> paid -> (refunded | reversed | disputed)
   |            |
   |            +-> failed | expired
   +-> pending_review -> paid | rejected | under_review
```

- `paid` only after authoritative provider/server verification or authorized manual approval.
- Client return URLs and screenshots never mark paid.
- Manual review records reviewer, trusted source, timestamp, and reason.
- Refund/reversal entitlement adjustment requires an explicit policy.
- Duplicate, delayed, out-of-order, forged, and replayed events are tested.

### 15.4 Platform policy gate

- Apple App Store payment rules must be researched and approved before any native iOS purchase experience.
- Android direct APK and future Play distribution have different policy and merchant constraints.
- Same ETB price everywhere does not override storefront rules; the capability policy may differ by platform.
- No workaround may be designed to evade store policy.
- The current PWA/companion has no purchase UI.

---

## 16. Future diagnostics and Site Agent boundary

**Deferred.** No discovery, scanning, or Site Agent endpoint is implemented now.

Architecture constraints for a future implementation:

- Mobile OS limits and NAT mean reliable LAN discovery cannot be promised from the cloud or phone.
- Site Agent runs on an authorized LAN host (Raspberry Pi, mini PC, Docker).
- Outbound authenticated connection only; no inbound camera/NVR exposure.
- Pairing uses a short-lived code plus device identity; keys rotate/revoke.
- Jobs are scoped, signed/authorized, time-limited, and audited.
- Read-only default; write actions require explicit confirmation and permission.
- Results are signed and associated with the agent, job, and scope.
- Credentials use encrypted secret storage; never sent to AI or logs.
- iOS multicast entitlement and PWA limitations are documented; manual IP entry remains the safe fallback.
- A lab test plan is required before any customer network use.

---

## 17. Future AI boundary

**Deferred.** No AI endpoint, key, corpus, or chat UI is in scope.

If approved later:

- Curated corpus with source documents, versioning, rights, and citations.
- Retrieval-augmented responses with citations and explicit uncertainty.
- Redaction of serials, IPs, customer data, and secrets before provider calls.
- Amharic/English answer following the selected language, with human-reviewed terminology.
- Prompt-injection defenses: treat retrieved content as untrusted, isolate instructions, validate outputs.
- No commands executed from model output.
- Evaluation set and human review before release.
- Provider retention/training terms, cost, and data residency approved.
- No model-specific claim without evidence.

---

## 18. Deployment architecture

### 18.1 Pilot topology

```mermaid
flowchart TB
    Internet["Internet"] --> Caddy["Caddy<br/>TLS, headers, rate limit"]
    Caddy --> Admin["Admin static app"]
    Caddy --> Companion["Companion PWA static app"]
    Caddy --> API["NestJS API"]
    API --> PG[("PostgreSQL 18")]
    API --> Redis[("Redis")]
    API --> Obj[("Object storage<br/>OCI or MinIO")]
    Worker["Worker<br/>BullMQ"] --> PG
    Worker --> Redis
    Worker --> Obj
    Backup["pgBackRest / encrypted backup"] --> Offsite[("Off-instance storage")]
    PG --> Backup
```

- Single Oracle Cloud Always Free ARM VM for pilot.
- Docker Compose or a minimal container runtime; no Kubernetes.
- Caddy/NGINX for TLS, security headers, request limits, and static hosting.
- PostgreSQL runs on a persistent block volume; container or host service with pinned version.
- Redis for BullMQ and rate limiting; optional if no async jobs are enabled, but required for PDFs/imports.
- Object storage: S3-compatible adapter; MinIO for local/dev, OCI Object Storage for pilot if quotas allow.
- Worker is a separate process/container from the API.
- Backups go off the VM; a backup on the same disk is not a backup.

### 18.2 Oracle Always Free constraints

Researched at blueprint time; re-verify current terms before provisioning.

- No Ethiopia region; Johannesburg is the nearest researched region.
- Always Free ARM allocation is limited (research indicated 2 OCPU / 12 GB memory); verify tenancy.
- Block volume and object storage are limited (research indicated 200 GB block and 20 GB object storage); media growth
  will exceed this.
- Home-region restriction and idle reclamation apply.
- No SLA.
- ARM64 images and Prisma engine support must be verified.
- Single VM means no high availability; maintenance causes downtime.
- Data residency/cross-border obligations require legal review; Johannesburg is not a claim of Ethiopian compliance.

**Production gate:** do not call this production-ready. Move to an approved paid/contracted environment with backups,
monitoring, availability, and data-residency review before handling paying customers or regulated data at scale.

### 18.3 Environments

| Environment | Purpose                           | Data                                          |
| ----------- | --------------------------------- | --------------------------------------------- |
| Local       | Development and tests             | Synthetic/disposable                          |
| CI          | Automated tests                   | Ephemeral fixtures                            |
| Pilot       | Approved real pilot organizations | Real data under pilot notice and legal review |
| Production  | Paying customers                  | Blocked until readiness gate                  |

- Separate databases, storage buckets, secrets, and domains.
- No production data in local/CI.
- Seed/demo data is clearly labelled and never mixed with real jobs.
- Environment is visible in app/admin version screens.

### 18.4 Configuration and secrets

- Secrets injected at runtime from an approved secret manager; never committed.
- `.env.example` contains names/placeholders only.
- Separate credentials per environment and service.
- Database and object-storage roles are least privilege.
- CI uses short-lived/OIDC credentials where supported; avoid long-lived cloud keys.
- Secret scanning and dependency scanning in CI.
- Rotation procedure and emergency revocation documented before production.

### 18.5 Network and TLS

- HTTPS only; HSTS after verification.
- Secure headers: CSP, frame-ancestors, nosniff, referrer policy, permissions policy.
- Admin and API same-site behind one origin where practical; explicit CORS allowlist otherwise.
- Database/Redis/object storage not publicly exposed.
- SSH restricted by key and source where possible; no password login.
- Outbound egress restricted to required services in production.
- Rate limiting at edge and API.
- Upload size and request body limits.

### 18.6 Backups and recovery

- Nightly PostgreSQL base backup plus WAL/continuous archiving if feasible.
- Encrypted backups to separate storage/region/account.
- Object storage versioning/lifecycle for evidence and generated reports.
- Monthly restore test into an isolated environment; record duration and result.
- Proposed pilot targets: RPO 24 hours, RTO 8 hours. These are not approved SLAs and must be confirmed.
- Export/restore must preserve organization boundaries and audit records.
- Test restoring a deleted file and a corrupted database.
- Document key custody and disaster contacts.

### 18.7 Observability

- Structured JSON logs with request ID, route, status, latency, actor ID (not email/token), organization ID, and error
  code.
- Redact passwords, tokens, authorization headers, cookies, receipt data, camera credentials, and sensitive PII.
- Health endpoints: liveness, readiness, DB, storage, queue.
- Metrics: request latency/error rate, sync failures/conflicts, job queue depth, PDF failures, upload failures, DB
  connections, disk, backup success.
- External uptime check.
- Error tracking with PII redaction, introduced only after policy approval.
- Audit events are separate from operational logs and protected from mutation.
- Alerts for auth anomalies, repeated 5xx, backup failure, disk pressure, certificate expiry, queue backlog, and failed
  imports.

### 18.8 CI/CD

```
PR -> install -> lint -> typecheck -> unit -> integration (Postgres/Redis)
   -> migration check -> contract/OpenAPI check -> secret scan -> dependency scan
   -> build API/admin/companion -> mobile typecheck/export
   -> preview artifact/static deploy (non-production)

main -> same checks -> build images -> deploy pilot -> smoke tests
release -> signed APK / PWA deploy / API image -> release metadata -> audit
```

- Migrations are expand/contract, backward-compatible with the running API.
- Take a backup before destructive migration; never drop columns in the same release that stops reading them.
- Rollback uses previous image/artifact plus compatible migrations; database rollback is a last resort with a tested
  plan.
- Release records include commit, artifact hash, migration set, and approver.
- Mobile releases: EAS Build or verified equivalent; signing credentials protected.
- PWA: cache busting and service-worker versioning; test update and rollback.
- No release claim without an actual successful pipeline run.

---

## 19. Security and privacy architecture

### 19.1 Security baseline

- OWASP ASVS current Level 2 target for applicable controls; verify the current version and scope.
- OWASP API Security Top 10 threat review.
- Argon2id; short-lived access tokens; rotating refresh tokens; MFA for admin.
- Deny-by-default authorization; tenant isolation tests.
- Input validation at every boundary; output encoding.
- Parameterized queries via Prisma; no raw SQL without review.
- CSRF protection for cookie-based admin refresh; SameSite and Origin checks.
- Rate limits and lockouts.
- Private files, content validation, size limits, malware scanning where available.
- SSRF protection: no arbitrary URL fetching; allowlist import sources and block private/link-local ranges for any URL
  fetch.
- Secure headers/CSP.
- Secret scanning, dependency scanning, SBOM/licence review.
- Encrypted transport and encrypted backups.
- No sensitive data in logs, analytics, prompts, or crash reports.
- Audit trail for privileged and material actions.

### 19.2 Threat summary

| Threat                               | Impact                    | Primary controls                                                                            |
| ------------------------------------ | ------------------------- | ------------------------------------------------------------------------------------------- |
| Cross-tenant IDOR/BOLA               | Data breach               | Organization-scoped repositories, policy checks, 404 on foreign IDs, tests                  |
| Account takeover                     | Data loss/abuse           | Argon2id, throttling, refresh rotation/reuse detection, MFA for admin, device list          |
| Stolen phone with offline data       | PII/evidence exposure     | OS sandbox, secure tokens, no camera passwords, app lock later, remote revoke, cache policy |
| Forged/stolen refresh token          | Session hijack            | Hashed opaque tokens, rotation, family revocation, device binding                           |
| Malicious file upload                | Malware/XSS/storage abuse | Type/content checks, size limits, private storage, safe download headers, scanning          |
| QR/deep-link abuse                   | Unauthorized access       | Opaque tokens, auth check, no secrets in QR, rate limits                                    |
| Sync replay/duplicate                | Duplicate assets/quotes   | Idempotency, unique ops, version checks, tests                                              |
| Admin CSRF/XSS                       | Full compromise           | SameSite, CSRF token, CSP, output encoding, MFA, dependency review                          |
| Equipment import poisoning           | Misleading specs          | Staging, validation, curator review, provenance, no auto-publish                            |
| PDF/report injection                 | Data exposure/execution   | Server templates, escaping, allowlisted fields, no arbitrary HTML                           |
| Backup theft                         | Full data exposure        | Encryption, restricted access, separate account, key management                             |
| Oracle/VM compromise                 | Broad impact              | Minimal services, patching, least privilege, no public DB, monitoring, rebuild runbook      |
| Payment fraud (future)               | Financial loss            | Provider verification, signatures, idempotency, amount/currency checks, reconciliation      |
| AI data leakage (future)             | PII/secret exposure       | Redaction, consent, provider terms, no credentials, evaluation                              |
| Site Agent lateral movement (future) | Customer LAN compromise   | Outbound-only, scoped read-only jobs, signed results, revocation                            |

### 19.3 Privacy

Data categories:

- Account identity and contact details.
- Organization membership and roles.
- Customer/site contacts and addresses.
- Job evidence: photos, notes, signatures, test results, network inventories.
- Device/session metadata and IP risk metadata.
- Audit and support records.
- Payment evidence when implemented (none now).

Controls:

- Collect only what the job requires.
- Separate customer PII from equipment/catalogue data.
- Consent/notice for photos, signatures, location, voice notes, and cross-border processing as required.
- Redact serials/IPs where not needed in reports; allow customer-safe views.
- Retention schedule by data class; legal hold for disputes.
- Access/export/deletion request path, subject to legal retention.
- Processor agreements and cross-border assessment before production.
- Ethiopian Personal Data Protection Proclamation No. 1321/2024 and related requirements require qualified local legal
  review. This document is not a compliance conclusion.
- Oracle Johannesburg hosting may involve cross-border transfer; assess and document before pilot/production.

### 19.4 Audit

Audit events include:

- Login success/failure, MFA, password/device changes.
- Role/membership changes.
- Stage transitions and exceptions.
- Quote issue/decision/version changes.
- Test result changes/retests/exceptions.
- Report generation/download/export.
- File access for sensitive evidence (where feasible).
- Equipment corrections/import publication.
- Admin configuration, release, and announcement changes.
- Payments when resumed.

Audit records are append-only to application users, access-controlled, and retained per policy.

---

## 20. Testing architecture

### 20.1 Layers

| Layer            | Scope                                                                                  | Tooling                                   |
| ---------------- | -------------------------------------------------------------------------------------- | ----------------------------------------- |
| Unit             | Domain rules, calculators, money, stage gates, sync conflict policy, localization keys | Vitest                                    |
| Integration      | API + PostgreSQL, authz, transactions, file metadata, queue jobs, migrations           | Vitest/Nest testing + disposable Postgres |
| Contract         | OpenAPI/Zod drift, generated client compatibility                                      | CI schema checks                          |
| Mobile component | Local repositories, forms, offline states, rendering                                   | React Native testing library              |
| Mobile E2E       | Hero flow, offline, camera/QR, deep links, update                                      | Maestro + physical device                 |
| Web E2E          | Admin RBAC, catalogue QA, audit, responsive/a11y                                       | Playwright                                |
| PWA              | Install, auth, offline cache, update, unsupported capability messaging                 | Playwright + real iPhone                  |
| Security         | Tenant isolation, authz matrix, replay, upload abuse, rate limit, secret scan          | Automated + manual review                 |
| Performance      | API latency, PDF time, sync throughput, app start                                      | Instrumented benchmarks                   |
| Recovery         | Backup restore, rollback, migration                                                    | Scheduled drills                          |

### 20.2 Test data

- Factories for organizations, users, jobs, surveys, designs, quotes, tests, assets.
- Synthetic customer names and photos; no real customer data.
- Amharic and English fixtures, including long strings and mixed identifiers.
- A 32-camera job for PDF/performance.
- Conflict fixtures for every entity policy.
- Equipment fixtures with missing, conflicting, and unverified fields.

### 20.3 Required scenarios

- Register/invite -> sign in -> create org -> device register -> create job.
- Survey offline -> design -> coverage pass/fail/insufficient -> sizing -> quote issue -> decision.
- Install -> commission fail -> retest -> exception -> handover -> assets/QR -> report.
- Sync duplicate/replay, 409 conflict, 401 refresh, 500 retry, cursor expiry.
- Cross-tenant access denied on every resource type.
- Role matrix for each protected action.
- File upload oversize/wrong type/malicious name/unauthorized download.
- Amharic PDF rendering and text extraction.
- PWA unsupported action messaging.
- Backup restore and release rollback rehearsal.

### 20.4 Quality gates

- No critical/high security defect open.
- No known data-loss path.
- No fabricated equipment/payment/coverage state.
- Coverage is measured for high-risk domain modules; no vanity global percentage substitutes for scenario tests.
- Real-device evidence for camera, storage, font, offline, install/update.
- Accessibility checks for admin and mobile.
- Documentation/traceability/progress updated.

---

## 21. Performance and capacity

### 21.1 Initial budgets

| Area              | Budget                                                     |
| ----------------- | ---------------------------------------------------------- |
| API read p95      | <= 300 ms server time, excluding files                     |
| API write p95     | <= 500 ms server time, excluding async jobs                |
| Sync push batch   | 50 operations, target <= 5 s p95                           |
| Equipment search  | <= 300 ms p95 on seeded catalogue                          |
| PDF generation    | <= 10 s typical 32-camera job                              |
| Mobile cold start | <= 3 s to usable cached shell on reference Android device  |
| Photo upload      | Resumable; user-visible progress; no blocking UI           |
| DB connections    | Bounded pool; monitor saturation                           |
| Disk              | Alert at 70%/85%; block risky writes at critical threshold |

These are engineering targets to validate, not customer SLAs.

### 21.2 Capacity assumption

- Up to 100 organizations and 1,000 monthly active technicians for initial architecture. Validate with pilot data; do
  not use as a market forecast.
- File storage is the dominant growth; measure bytes per job and set retention/compression policy.
- A single API/worker/DB host is acceptable for pilot only.
- The 20 GB object-storage allowance and 200 GB block volume are likely constraints before user scale; monitor and plan.

### 21.3 Optimization order

1. Fix N+1 queries and missing indexes.
2. Paginate and compress images.
3. Cache catalogue reads and entitlement snapshots.
4. Move PDF/import work to the worker.
5. Add read replicas/caching only with measured need.
6. Do not add microservices for scale that has not been observed.

---

## 22. Operational readiness

Before pilot:

- Environment provisioned with least-privilege credentials.
- TLS, DNS, backups, restore test, and uptime check working.
- Seed catalogue imported with provenance and a known version.
- Admin MFA and support accounts ready.
- Pilot onboarding script and support contact.
- Privacy notice, consent, and data-processing review completed for pilot scope.
- Incident response and breach-notification procedure documented; 72-hour capability is a legal/operational requirement
  to verify, not a claim.
- Monitoring/alerts and on-call expectations defined.
- Release signing and checksum verified.
- Rollback and minimum-version policy tested.

Before production:

- Paid/contracted hosting with SLA, capacity, and data-residency review.
- Payment/provider and native iOS decisions resolved if those features are in scope.
- Penetration/security review and threat-model sign-off.
- Backup/restore drill and disaster recovery exercise.
- Accessibility and Amharic review complete.
- Support, refunds/cancellations, retention, and deletion operations ready.
- Legal review of terms, privacy, tax, and platform policies.
- Capacity and cost model validated.

---

## 23. Risks and open architecture decisions

| Risk/decision                              | Impact                   | Handling                                                      |
| ------------------------------------------ | ------------------------ | ------------------------------------------------------------- |
| Oracle free tier reclamation/no SLA        | Pilot outage/data risk   | Backups, monitoring, paid production gate                     |
| Object storage quota                       | Evidence upload failure  | Compression, quotas, lifecycle, paid storage plan             |
| SQLite unencrypted at rest                 | Device-loss exposure     | OS sandbox, no credentials, app lock option, SQLCipher spike  |
| Sync conflict complexity                   | Data loss/trust          | Explicit policies, append-only evidence, chaos tests          |
| PDF/Ethiopic font pipeline                 | Broken reports           | Early spike, font embedding tests, fallback engine            |
| Expo native crypto for device keys         | Weak device binding      | Spike; documented opaque-secret fallback; no fake attestation |
| PWA limitations                            | Poor iPhone experience   | Narrow companion scope, explicit messaging, real-device tests |
| Prisma/PostgreSQL 18 compatibility         | Build/runtime risk       | Pin versions, CI integration tests, migration review          |
| NestJS/OpenAPI/Zod bridge                  | Contract drift           | Spike one source of truth; CI drift check                     |
| Equipment data quality/licence             | Wrong results/legal risk | Pinned source, staging, provenance, review, rights check      |
| Amharic font/licence coverage              | Unreadable UI/PDF        | Licence review, real-device rendering, human review           |
| Single-VM deployment                       | Downtime                 | Pilot acceptance; production gate                             |
| Ethiopian data residency                   | Legal exposure           | Counsel, data map, hosting review before production           |
| Admin account takeover                     | Platform compromise      | MFA, least privilege, step-up, monitoring                     |
| API contract changes break offline clients | Field failure            | Versioning, minimum version, compatibility tests              |
| Future payment scope creep                 | Delay/risk               | Entitlement seam only; separate ADR and phase                 |

### 23.1 ADR index

Decision records 0001-0022 are written. See the [ADR index](../adr/README.md) for status and links.

- ADR-0001 Monorepo and package boundaries.
- ADR-0002 Android-first Expo + PWA companion.
- ADR-0003 NestJS modular monolith.
- ADR-0004 PostgreSQL + Prisma and migration policy.
- ADR-0005 Job file aggregate and stage machine.
- ADR-0006 Offline sync and conflict policy.
- ADR-0007 Auth, session, and device identity.
- ADR-0008 Entitlements now, payments deferred.
- ADR-0009 Oracle Always Free pilot and production gate.
- ADR-0010 Equipment import and provenance.
- ADR-0011 PDF generation and Ethiopic fonts.
- ADR-0012 Local data protection/encryption.
- ADR-0013 No camera credentials in MVP.
- ADR-0014 PWA companion scope.
- ADR-0015 Data residency and privacy review.
- ADR-0016 Android distribution and release policy.
- ADR-0017 API contract source of truth.
- ADR-0018 Admin support access.
- ADR-0019 Token-only design system.
- ADR-0020 ONVIF and diagnostics boundary.
- ADR-0021 Access-control deferral.
- ADR-0022 Open-source repository adoption policy.

An ADR is not accepted until the owner/architecture reviewer records the decision and consequences. The index itself is
not approval.

---

## 24. Traceability and references

### 24.1 Traceability

- Product requirements: [app requirements](../01-product/app-requirements.md).
- UX and screens: [app design](../02-design/app-design.md).
- Decision log: [assumptions and open decisions](../assumptions-and-open-decisions.md).
- Requirement matrix: [traceability](../requirements-traceability.md).
- Delivery state: [progress](../progress.md).

### 24.2 Primary references

These must be re-checked at implementation time. Record title, URL, access date, and version in `docs/research/` before
relying on any external capability.

| Area                                                | Source                                                                          |
| --------------------------------------------------- | ------------------------------------------------------------------------------- |
| Expo overview and agents                            | https://docs.expo.dev/                                                          |
| Expo Router                                         | https://docs.expo.dev/router/introduction/                                      |
| Expo SQLite                                         | https://docs.expo.dev/versions/latest/sdk/sqlite/                               |
| Expo SecureStore                                    | https://docs.expo.dev/versions/latest/sdk/securestore/                          |
| Expo EAS Build / internal distribution / TestFlight | https://docs.expo.dev/build/introduction/                                       |
| React Native                                        | https://reactnative.dev/docs/getting-started                                    |
| NestJS                                              | https://docs.nestjs.com/                                                        |
| Prisma                                              | https://www.prisma.io/docs                                                      |
| PostgreSQL 18                                       | https://www.postgresql.org/docs/18/                                             |
| Oracle Always Free                                  | https://www.oracle.com/cloud/free/                                              |
| OWASP ASVS                                          | https://owasp.org/www-project-application-security-verification-standard/       |
| OWASP API Security                                  | https://owasp.org/API-Security/                                                 |
| WCAG 2.2                                            | https://www.w3.org/TR/WCAG22/                                                   |
| Apple App Store Review Guidelines                   | https://developer.apple.com/app-store/review/guidelines/                        |
| Google Play policy                                  | https://play.google.com/about/developer-content-policy/                         |
| Telebirr developer portal                           | https://developer.ethiotelecom.et/                                              |
| Chapa API v2                                        | https://docs.chapa.global/                                                      |
| CCTV camera database                                | https://github.com/ch-bas/cctv-camera-database                                  |
| ML Kit text recognition languages                   | https://developers.google.com/ml-kit/vision/text-recognition/v2                 |
| Model Context Protocol security                     | https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices |

### 24.3 Standards and legal notes

- DORI 2014 and IEC 62676-4:2025 thresholds require licensed source verification before production display. Do not
  reproduce a paid standard.
- Ethiopian Personal Data Protection Proclamation No. 1321/2024 requires qualified legal review. This document does not
  establish compliance.
- App-store rules, payment-provider capabilities, and merchant eligibility are not confirmed; they are deferred with
  payments/native iOS.
- No availability, security certification, or regulatory approval is claimed.

**Architecture status:** Blueprint for review. No component is implemented. The next bounded deliverables are the ERD,
API contract, sync protocol, threat model, and ADRs.
