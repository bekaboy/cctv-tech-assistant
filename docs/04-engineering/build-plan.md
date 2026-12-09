# Build Plan: From Documentation to the Complete App

**Status:** Build-ready plan; no code exists.  
**Date:** 2026-12-07  
**Purpose:** Sequence the monorepo, the 13-capability product, and the researched repositories into deliverable phases
with evidence gates.

---

## 1. What "using the repos" means

The surveyed repositories are inputs, not the architecture. Use them in four ways:

| Mode                   | Repositories                                                                 | How                                              |
| ---------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------ |
| **Data source**        | `ch-bas/cctv-camera-database`, `netbox-community/devicetype-library` (later) | Pinned import, checksum, staging, QA, provenance |
| **Runtime dependency** | `agsh/onvif` (Phase 3), PDF/font libraries after spike, Expo/NestJS/Prisma   | Installed, pinned, licence/security reviewed     |
| **Pattern reference**  | Snipe-IT, DocuSeal, InvoiceNinja, Leosac, Aporta, coverage planners          | Read-only; no code/assets/copy copied            |
| **Rejected**           | StrixCamDB (NC), unclear-licence repos                                       | No use                                           |

The defensible core remains the connected job file, evidence model, bilingual content, stage gates, and authorization.
The repos accelerate catalogue, diagnostics, and document rendering; they do not replace the product.

---

## 2. Target repository topology

```
cctv-technician-assistant/
├─ apps/
│  ├─ mobile/          Expo/React Native Android
│  ├─ admin/           React + Vite
│  ├─ companion/       React + Vite PWA
│  ├─ api/             NestJS
│  └─ worker/          NestJS/BullMQ worker
├─ packages/
│  ├─ contracts/       Zod schemas + generated OpenAPI types
│  ├─ domain/          Pure calculators, money, coverage, stage rules
│  ├─ db/              Prisma schema/client/repositories
│  ├─ design-tokens/   Shared tokens (web CSS + mobile TS)
│  ├─ i18n/            Typed am/en resources
│  └─ config/          lint/tsconfig/env
├─ infra/
│  ├─ docker/          Local Postgres/Redis/MinIO
│  ├─ caddy/           Reverse proxy
│  └─ oracle/          Pilot deployment notes (no secrets)
├─ scripts/
│  ├─ design-scan.mjs
│  ├─ contrast-check.mjs
│  ├─ shots.mjs
│  └─ import-cctv-db.mjs
├─ docs/
└─ .github/workflows/
```

---

## 3. Phase 0: foundations (before feature work)

### 3.1 Scaffold

Candidate commands; verify current versions and remove nested lockfiles:

```bash
# from an empty git repo
pnpm dlx create-turbo@latest .
pnpm dlx create-expo-app@latest apps/mobile --template blank-typescript
pnpm dlx @nestjs/cli new apps/api --package-manager pnpm --skip-git
pnpm create vite apps/admin --template react-ts
pnpm create vite apps/companion --template react-ts
pnpm dlx create-nest-app apps/worker   # or a small NestJS app
pnpm add -Dw typescript turbo vitest @playwright/test eslint prettier
```

Then:

- One root `pnpm-workspace.yaml`, one lockfile, one Turborepo pipeline.
- Pin Node LTS, pnpm, Expo SDK, React Native, NestJS, Prisma, PostgreSQL.
- Add `.nvmrc`, `.editorconfig`, `.gitignore`, `.env.example`.
- Add `packages/config` with shared tsconfig/eslint.
- Add `packages/contracts`, `domain`, `db`, `design-tokens`, `i18n`.
- Add Docker Compose for PostgreSQL/Redis/MinIO.
- Add CI: install, lint, typecheck, unit, integration, migration check, secret scan, dependency/licence scan, build.
- Add design scanner/contrast/screenshot scripts.
- Initialize git; first commit is the scaffold only.

**Exit:** clean clone installs, type-checks, tests, builds; CI green; no feature claim.

### 3.2 Design tokens and first screen

1. Accent selected: B. Instrument blue (`#1F5C8B` / `#7FB3D9`), 2026-12-07.
2. Create `packages/design-tokens` with the selected light/dark tokens; run the contrast check.
3. Add Inter + Noto Sans Ethiopic with licences.
4. Build one screen (Today empty state) as the visual reference; run scan + screenshots + Amharic test.
5. Do not build the rest until the reference is approved.

**Exit:** token file passes contrast; design scan clean; Direction visible on one real screen.

### 3.3 Data spikes

- Download `ch-bas` `v2.38.0` release assets; verify digests/counts/schema (executed 2026-12-08; see
  [equipment spike](../testing/phase-0-equipment-data-spike.md)).
- Build `scripts/import-cctv-db.mjs` dry run into staging; quarantine report; release-specific schema contract;
  namespaced IDs. Contract and synthetic fixtures are specified in
  [equipment import contract](../04-engineering/equipment-import-contract-v2.38.0.md) and
  `spikes/phase-0/equipment-data/fixtures.json`; importer code is not started.
- PDF/Ethiopic spike (ADR-0011) with a 4-page sample, then 32-camera report (x86_64 executed; ARM64/reviewer pending).
- Android SQLite/outbox spike: create/update/conflict/terminate/reopen.
- Device key/secure storage spike.
- PWA install/offline spike on real iPhone.
- Amharic rendering spike at 100%/200%.

**Exit:** evidence for each spike; ADRs updated from Proposed to Accepted/Rejected.

---

## 4. Phase 1: connected job-file MVP

### 4.1 Backend foundation

- Auth: register/login/refresh/logout, Argon2id, rotation/reuse detection.
- Organizations, memberships, invitations, roles.
- Device registration/challenge/revoke.
- Entitlement seam (admin-provisioned; no payments).
- Customers, sites, jobs, assignments, stage events, exceptions, comments.
- Audit events + `change_log`.
- File presign/finalize/access with private storage.
- OpenAPI generation + contract tests.
- Error model, pagination, idempotency, rate limits.
- Health/readiness, structured logs, metrics.

### 4.2 Survey

- Survey template/version, sections, camera positions, photos, unknowns.
- Completeness calculation.
- Offline local repositories + outbox for survey operations.
- Bilingual labels/validation.

### 4.3 Coverage and sizing

- `packages/domain`: FOV, coverage width, px/m, storage, bandwidth, PoE, UPS, cable, lens/FOV.
- Standards config tables + API; DORI/IEC labelled versions.
- Design versions/cameras/coverage results/assumption sets.
- Sizing snapshots immutable; server recompute.
- UI: design workspace, result rows, "Why this result?", coverage canvas/list equivalent.

### 4.4 Quote

- Quotes/versions/lines; server-side totals; tax state explicit.
- Issue immutability; decisions; PDF request.
- Bilingual quote template; no internal cost in customer PDF.
- No payment status/price plan/purchase CTA.

### 4.5 Install/commission/handover (MVP-lite)

- Install tasks, deviations, IP allocations.
- Commissioning run/tests/results/exceptions/sign-off.
- Handover checklist, assets, QR tokens, acceptance, report.
- Stage gates enforce required evidence; exceptions authorized.

### 4.6 Mobile field app

- Five-tab shell; Today/Jobs/Equipment/Tools/More.
- Job detail/stage rail; survey; design; quote; install; commission; handover.
- SQLite local schema + outbox + conflict UI.
- Camera/QR, photo compression, file upload, PDF preview.
- Amharic/English resources; offline/permission/error states.
- Signed APK build; update manifest; minimum version.

### 4.7 PWA companion

- Separate React/Vite PWA; sign-in, jobs, handover, assets, maintenance.
- Service worker caching; capability notices; real iPhone test.

### 4.8 Admin

- Organizations/users/devices; equipment imports/corrections; releases/announcements; audit; flags.
- No payment screens.
- MFA/step-up; support grants.

**Exit:** a technician completes survey → design → sizing → quote → lightweight commission → handover on a real Android
device, offline, with reviewable evidence; PWA companion works on a real iPhone; no fabricated specs or success states.

---

## 5. Phase 2: field operations and teams

- Full commissioning wizard.
- Maintenance plans/visits/findings; reminders via approved provider.
- Team review/approval queues, notifications, assignment.
- Richer reports/exports; organization administration.
- Equipment catalogue v1 (if not already seeded) with curator workflow.
- Performance/load testing; backup restore drill.

**Exit:** recurring maintenance and multi-technician review pass pilot acceptance.

---

## 6. Phase 3: equipment intelligence and diagnostics

- Equipment catalogue import/publish/rollback; search/aliases/provenance.
- QR/barcode identification; Latin OCR with confidence/manual fallback.
- Compatibility evidence states.
- Fault-finder trees (curated content).
- ONVIF read-only diagnostics spike/integration (if approved).
- NetBox/site-network documentation integration (if demanded).
- Access-control documentation scope (no hardware).

**Exit:** every intelligence result carries provenance/uncertainty; diagnostics are authorization-bound and read-only by
default.

---

## 7. Repository integration tasks

### 7.1 `ch-bas/cctv-camera-database`

1. Add an import manifest: repo, tag `v2.38.0`, commit `41d3278…`, asset SHA-256, access date.
2. Download `cameras.json`, `cameras.csv`, `nvrs.json`, `nvrs.csv`, `release-metadata.json`, and `cameras.zip` from the
   release, not a moving branch. Fetch `rtsp-patterns.json` from the pinned commit only if that layer is in scope.
3. Validate size/digests; stream parse; use the explicit
   [v2.38.0 import contract](../04-engineering/equipment-import-contract-v2.38.0.md) that declares the three generated
   fields.
4. Normalize brands/models/specs; preserve raw JSON; namespace camera and recorder IDs; withhold `configs` and narrative
   fields from publication.
5. Quarantine source-empty records, duplicate/conflict records, recorder-like camera records, and ambiguous free-text
   values.
6. Generate our own coverage/count report; do not copy upstream coverage.
7. Curator review; publish version; build search indexes.
8. Add provenance UI and correction/takedown path.
9. Execute the synthetic contract fixtures in the importer test suite; add rollback test.
10. Re-check licence/trademark before public release.

### 7.2 `agsh/onvif`

- Add only in Phase 3, behind `DiagnosticsAdapter`.
- Lab test with representative devices; no credentials in MVP.
- Read-only default; explicit authorization/scope; audit.
- No compatibility guarantee.

### 7.3 NetBox / device-type library

- Pattern reference for site/rack/network/cable docs.
- Optional Phase 3 data import (CC0), same provenance/QA gate.
- No MVP dependency.

### 7.4 PDF/font stack

- Spike Playwright Chromium first; `@react-pdf/renderer` fallback.
- Add Noto Sans Ethiopic (OFL-1.1) with licence notice.
- Build server templates, snapshot builder, worker job, signed download.
- Test 32-camera bilingual report on ARM64/pilot hardware.
- Record ADR-0011 decision.

### 7.5 Rejected/pattern-only repos

- Do not add WatermelonDB/PowerSync; keep SQLite/outbox.
- Do not copy Snipe-IT/DocuSeal/InvoiceNinja/Leosac/Aporta code.
- Do not use StrixCamDB (NC) or unclear-licence planners.
- Coverage planners are UX references only.

---

## 8. Dependency and licence policy

- Permissive runtime deps: MIT/Apache-2.0/BSD/ISC; pin; SBOM; notices.
- Copyleft (AGPL/EPL/ELv2/NC): no code copying; pattern reference only.
- Data: licence + trademark + provenance + QA.
- CI licence scan fails on unapproved licences.
- `THIRD_PARTY_NOTICES` and SBOM are release artifacts.

---

## 9. Environments and release

| Environment | Purpose          | Data                            |
| ----------- | ---------------- | ------------------------------- |
| Local       | Dev/test         | Synthetic                       |
| CI          | Automated        | Ephemeral                       |
| Pilot       | Real pilot orgs  | Real data under reviewed notice |
| Production  | Paying customers | Blocked until readiness gate    |

- Docker Compose local: PostgreSQL 18, Redis, MinIO.
- Pilot: Oracle Always Free single ARM VM; Caddy; API/worker/DB/object storage; off-instance backups.
- Production: paid/contracted host, SLA, data-residency review, restore drill, security review.
- Android: signed APK, checksum, update manifest, minimum version, rollback.
- PWA: cache busting/service-worker versioning; test update/rollback.
- API: expand/contract migrations; backup before destructive change; rollback plan.

---

## 10. Quality gates

### Per feature

- Acceptance criteria before code.
- Unit/integration/E2E as appropriate.
- Type-check, lint, format, migration, build.
- Amharic/English complete; reviewer for production.
- Loading/empty/error/offline/permission/pending/success.
- Backend authz/audit tests.
- Security/privacy review.
- Docs/traceability/progress updated.

### Per release

- No critical/high security defect open.
- No known data-loss path.
- No fabricated equipment/payment/coverage state.
- Real-device evidence for camera/QR/fonts/offline/install/update.
- Accessibility checks.
- Backup restore/rollback rehearsal.
- Design scan/PROOF on UI changes.
- Signed APK/checksum; PWA version; API image; release record.

---

## 11. First 10 working days (suggested)

| Day | Work                                                        |
| --- | ----------------------------------------------------------- |
| 1   | Accent selection; scaffold monorepo; CI skeleton            |
| 2   | Tokens/contrast; fonts; Today reference screen; design scan |
| 3   | Auth/org/device schema + API skeleton                       |
| 4   | Jobs/stage events/audit/change log                          |
| 5   | Survey schema/API + local SQLite/outbox spike               |
| 6   | Coverage domain + standards config + tests                  |
| 7   | Design workspace UI + result/why                            |
| 8   | Sizing domain + snapshots                                   |
| 9   | Quote schema/totals/PDF spike                               |
| 10  | End-to-end hero-flow skeleton + retro/evidence              |

This is a planning estimate, not a delivery promise. Real-device, legal, and reviewer gates can change it.

---

## 12. Risks

| Risk                   | Mitigation                                          |
| ---------------------- | --------------------------------------------------- |
| Scaffold/tooling drift | Pin versions; lockfile; clean-clone CI              |
| Design rework          | Accent/Direction approval before screens            |
| Sync bugs              | Test vectors first; chaos/device tests              |
| Equipment data quality | Staging/quarantine/provenance; curator              |
| PDF/Ethiopic failure   | Early spike; fallback engine                        |
| PWA limits             | Narrow scope; real iPhone tests; capability copy    |
| Oracle capacity        | Monitor; lifecycle/compression; production gate     |
| Legal/privacy          | Counsel before real data; data map                  |
| Scope creep            | Payments/AI/iOS/access hardware explicitly deferred |

---

## 13. Immediate next actions

1. Accent B is selected (2026-12-07); owner approves the Direction.
2. Approve the core docs and ADRs (or mark changes).
3. Run Phase 0 spikes (PDF, SQLite/outbox, device key, PWA, Amharic).
4. Scaffold the monorepo and CI.
5. Build the Today reference screen and pass design scan.
6. Start auth/org/job backend and the hero-flow skeleton.

**Status:** Plan only. No scaffold, dependency, migration, test, build, or deployment exists.
