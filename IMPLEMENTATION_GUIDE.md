# CCTV Technician Assistant — Monorepo Implementation Guide

**Status:** Proposed blueprint. No code exists yet.  
**Owner approval required:** Direction + token file + contrast gate before scaffold.  
**Legal gate:** OD-011 / B-009 must close before equipment import publish.

---

## 1. Repository Layout (pnpm + Turborepo)

```
cctv-tech-assistant/
├── apps/
│   ├── mobile/                    # Expo/React Native (Android APK + iOS PWA build)
│   │   ├── src/
│   │   │   ├── components/        # Reusable UI primitives (Button, Card, Input, ScanView, MapView…)
│   │   │   ├── screens/           # Route-level screens grouped by tab/stack
│   │   │   ├── navigation/        # React Navigation config, deep links, guarded routes
│   │   │   ├── hooks/             # Cross-cutting hooks (useAuth, useSync, useOffline, useI18n…)
│   │   │   ├── utils/             # Helpers (date, money, units, validation, formatting)
│   │   │   ├── store/             # Zustand/Redux Toolkit slices + persistence
│   │   │   ├── services/          # API client, sync queue, SQLite, crypto, notifications
│   │   │   ├── i18n/              # en/am resources, plural rules, RTL-aware formatting
│   │   │   ├── assets/            # Fonts (Noto Sans Ethiopic), icons, images
│   │   │   ├── types/             # Local TypeScript types extending shared-types
│   │   │   └── constants/         # App-wide enums, config values, feature flags
│   │   ├── app.json / app.config.ts
│   │   ├── eas.json
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── admin/                     # React + Vite PWA (desktop browser for managers)
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   ├── hooks/
│       │   ├── utils/
│       │   ├── store/
│       │   ├── services/
│       │   ├── types/
│       │   └── i18n/
│       ├── index.html
│       ├── vite.config.ts
│       ├── tsconfig.json
│       └── package.json
│
├── packages/                      # Internal libraries (published to local registry or workspace:*)
│   ├── api-client/                # Generated OpenAPI client + runtime helpers
│   ├── shared-types/              # Zod schemas + TS types for API, DB, sync, domain
│   ├── ui-tokens/                 # Design tokens (colors, spacing, radius, typography) — source of truth
│   ├── config/                    # Validated env schema (Zod), feature flags, build-time constants
│   ├── db-schema/                 # Prisma schema + migrations + seed scripts
│   ├── auth-utils/                # Token storage, refresh, device identity, crypto helpers
│   ├── sync-engine/               # Outbox, pull/push, conflict resolution, attachment sync
│   ├── equipment-core/            # Search, filters, provenance, compatibility rules, fixtures
│   ├── report-core/               # PDF template engine, bilingual renderer, signing, metadata
│   ├── coverage-core/             # DORI/IEC 62676-4 engine, camera placement, exports
│   ├── sizing-core/               # Bandwidth, storage, POE, power calculators
│   ├── quote-core/                # BOM, ETB pricing, tax, discount, bilingual quote PDF
│   ├── commission-core/           # Checklists, evidence capture, sign-off, test vectors
│   └── identification-core/       # QR/barcode, OCR pipeline, resolver, confidence scoring
│
├── tools/
│   ├── import-scripts/            # ch-bas importer, dry-run, quarantine, publish, rollback
│   ├── spike-runners/             # Reproducible spike scripts (PDF, SQLite, device-key, etc.)
│   └── generators/                # OpenAPI → client, Prisma → Zod, token → platform files
│
├── infra/
│   ├── docker/                    # docker-compose.yml for local Postgres, Redis, MinIO, mailpit
│   ├── terraform/                 # Oracle Always Free + optional paid infra
│   ├── k8s/                       # Helm charts for API, worker, admin (pilot → prod)
│   └── scripts/                   # Provisioning, backup, restore, rotate-secrets
│
├── docs/                          # (already exists — keep as source of truth)
│
├── spikes/                        # Phase 0 evidence (already exists)
│
├── .github/
│   └── workflows/                 # CI: lint, typecheck, test, build, sbom, licence, deploy
│
├── turbo.json                     # Turborepo pipeline
├── pnpm-workspace.yaml
├── package.json                   # Root scripts, devDependencies (turbo, eslint, prettier, typescript)
├── tsconfig.base.json
├── .eslintrc.cjs
├── .prettierrc
├── .env.example
├── .gitignore
├── README.md
└── LICENSE
```

---

## 2. Piece-by-Piece Build Order

> Each piece is a **vertical slice** that can be tested independently. The pieces are ordered by dependency, not by
> “frontend first.”  
> **Do not start Piece 1 until Direction approval + token file pass contrast.**

| Piece  | Name                                   | Deliverable                                                                                                                                                                                 | Depends on         | Exit Evidence                                                                                                            |
| ------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| **0**  | **Scaffold & Gates**                   | pnpm workspace, Turborepo, CI, ESLint/Prettier, TypeScript base, `ui-tokens` package with accent B, contrast script, Husky, `changesets`, `.env.example`                                    | Direction approval | `pnpm lint && pnpm typecheck && pnpm test:unit` green; token contrast passes; CI runs on PR                              |
| **1**  | **Auth & Device Identity**             | `auth-utils`: register/login, JWT + refresh, device challenge/registration, secure storage (Android Keystore / iOS Keychain), app lock, offline session resume                              | 0                  | Unit tests for token refresh, challenge/response, lock/unlock; no plaintext secrets in logs                              |
| **2**  | **Offline SQLite + Outbox**            | `sync-engine` + `db-schema`: SQLite schema, outbox table, CRUD base, conflict policy per entity, idempotency keys, attachment queue                                                         | 0, 1               | Chaos test: create/update/delete offline → online → replay; no lost writes; conflict UI appears for critical entities    |
| **3**  | **API Contract & NestJS Backend**      | OpenAPI 3.1 doc, NestJS modules (auth, orgs, jobs, equipment, quotes, reports, admin), Prisma + Postgres, Zod validation, RBAC guards, audit log                                            | 0, 1               | Contract tests: generated client ↔ OpenAPI; integration tests hit real Postgres; 100% endpoint authz coverage            |
| **4**  | **Equipment Import & Catalogue**       | `import-scripts` dry-run → staging → quarantine → curator review → publish v1; `equipment-core` search/filters/provenance; positive public-field allow-list; credential scan; rollback test | 0, 3, OD-011/B-009 | Import run manifest + quarantine report; 0 hard-quarantine in publish set; synthetic fixtures pass; rollback restores v0 |
| **5**  | **Job File Aggregate (Lead → Survey)** | `jobs` API + mobile screens: create lead, assign tech, offline survey form (site, rooms, risks, photos), stage gate to Design                                                               | 1, 2, 3            | Offline survey creates/edits → sync → server persists; stage gate enforced; Amharic/English labels                       |
| **6**  | **Coverage Design (DORI/IEC)**         | `coverage-core` engine + mobile map screen: import floor plan, place cameras, auto-calc DORI/IEC, export PDF layer                                                                          | 2, 3, 4            | 4-camera test plan matches hand calc; PDF export has scale, legend, bilingual labels                                     |
| **7**  | **Sizing Calculators**                 | `sizing-core`: bandwidth (per stream + overhead), storage (retention × bitrate × motion%), PoE budget, power, cable runs                                                                    | 2, 3, 4            | Unit tests against vendor spec sheets; results feed Quote piece                                                          |
| **8**  | **Bilingual Quote Builder**            | `quote-core`: BOM from design + sizing, ETB line items, tax, discount, validity, bilingual PDF, versioning                                                                                  | 3, 4, 6, 7         | Quote PDF renders Amharic + English, selectable text, embedded fonts, totals match ETB calc                              |
| **9**  | **Install Pack & Commissioning**       | `commission-core`: checklists (power, network, focus, recording, motion, analytics), evidence capture (photo/video/signature), sign-off, test vectors                                       | 2, 3, 5            | Offline commissioning creates evidence → sync → PDF handover report with all evidence embedded                           |
| **10** | **Handover & Maintenance**             | Asset register (QR per device), maintenance plans/visits/findings, reminders, bilingual reports                                                                                             | 2, 3, 9            | QR scan opens asset; recurring visit creates finding → report; reminder fires                                            |
| **11** | **Identification (QR/Barcode/OCR)**    | `identification-core`: resolver pipeline (QR → barcode → OCR → manual), confidence, candidate UI, offline cache                                                                             | 2, 4               | 20-device test set: ≥ 90% correct candidate at top-1; OCR latency < 3 s on mid-range Android                             |
| **12** | **Admin PWA**                          | React + Vite: org/users, job dashboard, equipment curation, report review, audit log, feature flags                                                                                         | 3, 4               | Manager approves quote → tech sees it offline; equipment curator resolves conflict → publish v2                          |
| **13** | **Report Worker (PDF/Ethiopic)**       | Playwright Chromium worker: templates, bilingual, photos, signatures, metadata scrub, signed URL download                                                                                   | 3, 8, 9            | 32-camera bilingual report on ARM64: tagged PDF, outline, embedded fonts, median < 500 ms                                |
| **14** | **Sync Hardening & Conflict UI**       | Per-entity conflict resolution (last-write-wins for notes, manual for money/gates/evidence), tombstones, reopen/terminate                                                                   | 2, 5–11            | Conflict injection test: concurrent edits → UI shows diff → tech chooses → sync converges                                |
| **15** | **PWA Companion (iPhone)**             | Vite + Workbox: installable, offline job view (read-only), equipment search, quote preview, limitation messaging                                                                            | 1, 3, 12           | iPhone Safari: install prompt → offline open → read-only data fresh < 24 h                                               |
| **16** | **Hardening & Pilot Prep**             | SQLCipher spike, secret scan, dependency licence audit, load test, backup/restore drill, RPO/RTO sign-off                                                                                   | All                | Pilot acceptance checklist green; no Critical/High findings                                                              |

---

## 3. Cross-Cutting Concerns (apply to every piece)

| Concern                                     | Where Enforced                                                                                         |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Bilingual from day 1**                    | Every string in `i18n` packages; Amharic = LTR; no hardcoded text in components                        |
| **Money = integer minor units (ETB cents)** | `shared-types` `Money` brand; `quote-core`/`sizing-core` never use float                               |
| **UTC storage, ET timezone display**        | `db-schema` timestamps UTC; `utils/date` formats to Africa/Addis_Ababa                                 |
| **Metric units only**                       | `shared-types` `Length`, `Weight`, `Temperature` brands; no imperial                                   |
| **No credentials in MVP**                   | `auth-utils` stores only auth tokens; `equipment-core` never returns default creds; `configs` withheld |
| **Provenance on every spec**                | `equipment-core` returns `source_url`, `last_verified`, `verification_state`                           |
| **Design tokens only**                      | `ui-tokens` is single source; no hex in components; accent B enforced                                  |
| **No gradients/pills/badges/emoji**         | ESLint rule + design scan in CI                                                                        |
| **Accessibility**                           | Contrast ≥ 4.5:1; touch target ≥ 48 dp; talkback/VoiceOver labels; 100%/200% font scaling test         |
| **Offline-first**                           | Every create/update goes to outbox; reads from SQLite; sync is background                              |
| **Tenant isolation**                        | Every API call scoped to `organization_id`; RLS in Postgres; mobile store partitioned                  |
| **Audit trail**                             | Every mutating action writes `audit_events`; mobile logs local `change_log`                            |

---

## 4. Key Technical Decisions (from ADRs)

| ADR  | Decision                                                                    | Impact on Build                                                             |
| ---- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 0002 | Android-first, signed direct APK; iPhone PWA companion; native iOS deferred | Expo `eas build --platform android`; PWA from `admin` build                 |
| 0003 | NestJS modular monolith                                                     | Single deployable API; modules map to pieces 3, 5–10                        |
| 0004 | PostgreSQL + Prisma, expand/contract migrations                             | `db-schema` package owns schema; zero-downtime deploys                      |
| 0005 | Job file aggregate + stage machine                                          | Piece 5 owns aggregate; stage transitions are server-authoritative          |
| 0006 | Offline SQLite + outbox, no blind LWW                                       | Piece 2; conflict policy per entity                                         |
| 0007 | Device identity + challenge/response                                        | Piece 1; hardware-backed keystore                                           |
| 0008 | Entitlements now, payments deferred                                         | No payment UI/schema; `entitlements` table only                             |
| 0009 | Oracle Always Free pilot                                                    | `infra/terraform` provisions Autonomous DB, Compute, Object Storage         |
| 0010 | Equipment import pinned v2.38.0, contract + fixtures                        | Piece 4; import blocked until OD-011/B-009                                  |
| 0011 | Chromium HTML→PDF (Playwright); `@react-pdf/renderer` fallback              | Piece 13; ARM64 spike required                                              |
| 0013 | No camera/NVR credentials in MVP                                            | `equipment-core` strips `configs`; `identification-core` never stores creds |
| 0014 | PWA companion scope                                                         | Piece 15; read-only, honest limitation messaging                            |
| 0019 | Token-only design system                                                    | `ui-tokens` package; accent B; Direction approval gate                      |

---

## 5. Definition of Done per Piece

A piece is **done** when **all** are true:

1. Unit tests ≥ 90% on domain logic (money, sizing, coverage, stage gates, conflict resolution).
2. Contract tests pass (generated client ↔ OpenAPI; Prisma ↔ Zod).
3. Integration tests hit real Postgres/Redis/MinIO in CI docker-compose.
4. Offline/online sync test passes for the piece’s entities.
5. Amharic + English screenshots at 100% and 200% font scale; contrast passes.
6. Design scan: tokens only, no banned patterns, accent B only.
7. Security scan: no secrets, no `eval`, no unsafe HTML, dependencies clean.
8. Documentation updated: API changes reflected in OpenAPI; ADR updated if architecture shifts.
9. No `IMPLEMENTED` claim without linked test evidence in `docs/testing/`.

---

## 6. First Sprint (after Direction approval)

| Day | Task                                                                                                                                             | Owner    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| 1   | `pnpm init -w`; add `turbo`, `typescript`, `eslint`, `prettier`, `husky`, `lint-staged`, `changesets`                                            | Lead     |
| 1   | Create `packages/ui-tokens` with accent B, contrast script, `token.json` output for RN + Web                                                     | Design   |
| 1   | CI workflow: `pnpm install --frozen-lockfile → lint → typecheck → test:unit → build`                                                             | DevOps   |
| 2   | `packages/config` with Zod env schema; `.env.example`                                                                                            | Lead     |
| 2   | `packages/shared-types`: `Money`, `Length`, `Temperature`, `Weight`, `DateTime`, `OrganizationId`, `UserId`, `JobId`, `EquipmentId` brands + Zod | Arch     |
| 2   | `packages/auth-utils`: secure storage interface, token refresh, device challenge stub                                                            | Security |
| 3   | `apps/mobile` Expo init (TypeScript, React Navigation, Reanimated, MMKV, expo-sqlite, expo-crypto, expo-localization)                            | Mobile   |
| 3   | `apps/admin` Vite + React + TS + React Router + TanStack Query + Workbox                                                                         | Web      |
| 3   | `packages/db-schema` Prisma init; `docker-compose.yml` Postgres + Redis + MinIO + mailpit                                                        | Backend  |
| 4   | NestJS API scaffold: `AuthModule`, `OrgModule`, `HealthModule`; OpenAPI `@nestjs/swagger`                                                        | Backend  |
| 4   | Generated API client in `packages/api-client` (openapi-typescript-codegen or `orval`)                                                            | Backend  |
| 5   | Unit test harness: Vitest + `@testing-library/react-native` + `@testing-library/react`                                                           | QA       |
| 5   | Run contrast script on `ui-tokens`; fail CI if any pair < 4.5:1                                                                                  | Design   |
| 5   | **Sprint review**: token file passes, CI green, mobile/admin boot, DB migrates, OpenAPI served                                                   | All      |

---

## 7. Resource Register (what we have / what we need)

| Resource                                                                                              | Status                                                        | Notes                                                                                         |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Master spec + PDF**                                                                                 | ✅ In repo                                                    | Source of truth                                                                               |
| **Requirements / Design / Architecture / ERD / API / Sync / Security / Privacy / Test / Build / Ops** | ✅ In `docs/`                                                 | All Proposed; review before scaffold                                                          |
| **ADRs (22)**                                                                                         | ✅ In `docs/adr/`                                             | 4 Accepted (owner direction), 1 Blocked, rest Proposed                                        |
| **Accent B tokens**                                                                                   | ✅ In `DESIGN.md` §1.2                                        | Need `ui-tokens` package + contrast gate                                                      |
| **PDF/Ethiopic spike evidence**                                                                       | ✅ `docs/testing/phase-0-pdf-ethiopic-spike.md`               | ARM64, real template, Amharic review pending                                                  |
| **Equipment v2.38.0 spike evidence**                                                                  | ✅ `docs/testing/phase-0-equipment-data-spike.md`             | Contract + fixtures in `docs/04-engineering/` + `spikes/phase-0/equipment-data/fixtures.json` |
| **Equipment import contract**                                                                         | ✅ `docs/04-engineering/equipment-import-contract-v2.38.0.md` | Proposed; blocked by OD-011/B-009                                                             |
| **Noto Sans Ethiopic (OFL-1.1)**                                                                      | 🔲 Need upstream release pinned                               | `apps/mobile/assets/fonts/`, `apps/admin/public/fonts/`                                       |
| **ch-bas release assets**                                                                             | ✅ Downloaded + hashed in `/tmp/opencode/cctv-db/release/`    | Import script fetches from GitHub Releases at build time                                      |
| **Oracle Always Free tenancy**                                                                        | 🔲 Not provisioned                                            | `infra/terraform` ready; needs account                                                        |
| **Android signing / EAS**                                                                             | 🔲 Not configured                                             | `eas.json` + credentials after Direction approval                                             |
| **Real Android device (API 34+)**                                                                     | 🔲 Needed for Piece 2, 11, 13, 15                             | Budget/procure                                                                                |
| **Real iPhone (iOS 17+)**                                                                             | 🔲 Needed for Piece 15                                        | Budget/procure                                                                                |
| **Amharic technical reviewer**                                                                        | 🔲 Not recruited                                              | Required for Piece 1, 8, 13                                                                   |
| **Ethiopian legal/privacy counsel**                                                                   | 🔲 Not engaged                                                | Required before pilot data                                                                    |
| **Email/SMS provider**                                                                                | 🔲 Not selected                                               | Required for Piece 1 (verification)                                                           |
| **Pilot customers + consent**                                                                         | 🔲 Not recruited                                              | Required for pilot phase                                                                      |

---

## 8. Risk & Mitigation (top 5)

| Risk                                      | Likelihood | Impact                  | Mitigation                                                                        |
| ----------------------------------------- | ---------- | ----------------------- | --------------------------------------------------------------------------------- |
| OD-011/B-009 delays equipment import      | High       | Blocks Piece 4, 6, 7, 8 | Build Pieces 1–3, 5 without catalogue; use manual equipment entry fallback        |
| ARM64 PDF worker slower / memory pressure | Medium     | Delays Piece 13         | Spike early on Oracle ARM64; fallback to `@react-pdf/renderer` for simple reports |
| Amharic rendering bugs at 200%            | Medium     | Blocks pilot            | Font spike (Piece 0.5); test on real device before Piece 1                        |
| Offline sync conflict on money/gates      | Low        | Data corruption         | Strict per-entity policy (Piece 2); chaos tests in CI; manual resolution UI       |
| Oracle Free Tier quota exceeded           | Low        | Pilot outage            | Terraform monitors; alert at 70%; paid upgrade path documented                    |

---

## 9. How to Use This Guide

1. **Owner approves Direction** → record in `docs/assumptions-and-open-decisions.md` with date.
2. **Create `ui-tokens` + contrast gate** → CI fails until accent B tokens pass.
3. **Work pieces in order** (0 → 16). Do not skip dependencies.
4. **Each piece merges only when its DoD checklist passes** (CI + human review).
5. **Update `docs/progress.md`** after every piece with evidence links.
6. **When Piece 16 green** → pilot launch checklist; then production hardening sprint.

---

## 10. Appendix: Package Dependency Graph (simplified)

```
ui-tokens
  ↑
config ← shared-types ← auth-utils
  ↑           ↑            ↑
db-schema ← api-client ← sync-engine
  ↑           ↑            ↑
equipment-core  quote-core  coverage-core  sizing-core  commission-core  identification-core  report-core
  ↑               ↑            ↑            ↑             ↑                ↑                ↑
        (all consumed by apps/mobile, apps/admin, NestJS modules, import-scripts)
```

---

**This guide is the execution blueprint. It does not claim implementation. The first line of app code is written after
Piece 0 passes CI and the token file passes contrast.**
