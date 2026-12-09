# CCTV Technician Assistant — Complete Project Specification

**Version:** 1.0 (Blueprint Phase Complete)  
**Date:** 2026-12-08  
**Status:** Awaiting Direction approval to begin implementation

---

## 1. Product Vision & Scope

### 1.1 Core Promise

A **bilingual (Amharic/English), field-first, offline-capable workspace** for CCTV and access-control technicians in
Ethiopia. The app guides a technician through the entire job lifecycle — **Lead → Survey → Design → Quote → Install →
Commission → Handover → Maintain** — with evidence-based decisions, provenance on every specification, and honest
uncertainty labelling.

### 1.2 Target Users

| Primary                                              | Secondary                                        |
| ---------------------------------------------------- | ------------------------------------------------ |
| Field technicians (site survey, install, commission) | Project managers (quote approval, dashboard)     |
| Small CCTV/security firms (5–50 techs)               | Business owners (revenue, maintenance contracts) |
|                                                      | Future: Site Agent (read-only diagnostics)       |

### 1.3 Non-Goals (Explicitly Deferred)

- ❌ Native iOS app (PWA companion only)
- ❌ Payments/subscriptions/checkout (architecture seams only)
- ❌ Live VMS / video streaming
- ❌ Full accounting / payroll / CRM
- ❌ Marketplace for equipment sales
- ❌ AI chatbot / LLM troubleshooting (deferred)
- ❌ Google Play / Apple App Store distribution (direct APK + PWA)

---

## 2. Feature Specification (13 Capabilities)

| #   | Capability                  | MVP Scope                                                                                                                       | v1.1+ Scope                                                |
| --- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| 1   | **Today / Job Dashboard**   | Offline job list, stage gates, sync status                                                                                      | Team view, notifications, SLA timers                       |
| 2   | **Survey**                  | Site form (rooms, risks, photos, floor plan), GPS, offline                                                                      | Voice notes, laser measure BT, multi-floor                 |
| 3   | **Coverage Design**         | Import floor plan, place cameras, DORI/IEC 62676-4 auto-calc, PDF export                                                        | Auto-layout optimizer, 3D preview, multi-sensor            |
| 4   | **Equipment Catalogue**     | Search, filters, provenance, compatibility states (4 levels), QR/barcode/OCR ID                                                 | Community notes, firmware tracker, NDAA filter             |
| 5   | **Sizing Calculators**      | Bandwidth (per stream + overhead), storage (retention × bitrate × motion%), PoE budget, power, cable runs                       | Thermal, wireless link budget, UPS sizing                  |
| 6   | **Bilingual Quote Builder** | BOM from design + sizing, ETB line items, tax, discount, validity, bilingual PDF, versioning                                    | Margin templates, supplier cost sync, e-signature          |
| 7   | **Install Pack**            | Checklists per device (power, network, focus, recording, motion, analytics), evidence capture (photo/video/signature)           | QR asset tagging, staged install, subcontractor handoff    |
| 8   | **Commissioning**           | Core tests (power, network, focus, recording, motion, analytics), sign-off, test vectors PDF                                    | Full wizard, automated ONVIF probe, benchmark report       |
| 9   | **Handover & Assets**       | Asset register (QR per device), maintenance plans/visits/findings, bilingual reports, reminders                                 | Client portal, warranty tracker, SLA dashboard             |
| 10  | **Maintenance**             | Recurring visits, findings, evidence, next-schedule, bilingual report                                                           | Predictive (disk health, camera uptime), parts forecasting |
| 11  | **Identification**          | QR → barcode → OCR → manual fallback, confidence scoring, candidate UI, offline cache                                           | RFID/NFC, serial OCR, model enrichment                     |
| 12  | **Admin PWA**               | Org/users, job dashboard, equipment curation (conflict resolution), report review, audit log, feature flags                     | Multi-org, white-label, API key management                 |
| 13  | **Reports (PDF/Ethiopic)**  | Bilingual handover, commissioning, quote, maintenance; tagged PDF, embedded Noto Sans Ethiopic, selectable text, metadata scrub | Scheduled batch, digital signature, archive                |

---

## 3. Technical Architecture

### 3.1 Platform Decisions (from ADRs)

| ADR  | Decision                                                                        | Rationale                                                                                           |
| ---- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 0002 | **Android-first, signed direct APK**; iPhone PWA companion; native iOS deferred | Ethiopia market >90% Android; direct distribution avoids Play Store delays; PWA covers iPhone pilot |
| 0003 | **NestJS modular monolith**                                                     | Single deployable, clear module boundaries, zero-downtime deploys                                   |
| 0004 | **PostgreSQL + Prisma**, expand/contract migrations                             | Type-safe, RLS for tenant isolation, Oracle Always Free compatible                                  |
| 0005 | **Job file aggregate + stage machine**                                          | Lead→Survey→Design→Quote→Install→Commission→Handover→Maintain; server-authoritative transitions     |
| 0006 | **Offline SQLite + outbox**, no blind LWW                                       | Per-entity conflict policy (manual for money/gates/evidence); durable replay                        |
| 0007 | **Device identity + challenge/response**                                        | Hardware-backed keystore (Android Keystore / iOS Keychain); no camera credentials in MVP            |
| 0008 | **Entitlements now, payments deferred**                                         | `entitlements` table only; no payment UI/schema                                                     |
| 0009 | **Oracle Always Free pilot**                                                    | Autonomous DB (20GB), 4 Ampere ARM CPUs, 24TB object storage, free tier                             |
| 0010 | **Equipment import pinned v2.38.0**, contract + fixtures                        | Reproducible, auditable, legal gate (OD-011/B-009) before publish                                   |
| 0011 | **Chromium HTML→PDF (Playwright)**; `@react-pdf/renderer` fallback              | Ethiopic shaping, tagged PDF, ARM64 spike required                                                  |
| 0013 | **No camera/NVR credentials in MVP**                                            | `configs` withheld; `identification-core` never stores creds                                        |
| 0014 | **PWA companion scope**                                                         | Read-only, honest limitation messaging, 24h stale data warning                                      |
| 0019 | **Token-only design system**                                                    | `ui-tokens` package; accent B; Direction approval gate                                              |

### 3.2 Monorepo Structure (pnpm + Turborepo)

```
cctv-tech-assistant/
├── apps/
│   ├── mobile/          # Expo 50 / React Native 0.73 / TypeScript
│   │   ├── Navigation:  React Navigation 6 (native-stack + bottom-tabs)
│   │   ├── State:       Zustand + MMKV persistence
│   │   ├── Data:        expo-sqlite (SQLite) + TanStack Query (server)
│   │   ├── Sync:        Custom outbox + pull/push + conflict resolution
│   │   ├── Crypto:      expo-crypto + expo-secure-store (Keystore/Keychain)
│   │   ├── i18n:        i18next + react-i18next (en/am, LTR)
│   │   ├── UI:          Tokens from @cctv/ui-tokens; Reanimated 3 gestures
│   │   ├── Camera/Scan: expo-camera, expo-barcode-scanner, ML Kit OCR
│   │   ├── Maps:        react-native-maps (Google Maps Android)
│   │   ├── PDF View:    react-native-pdf / WebView for preview
│   │   └── Build:       EAS Build (production APK), expo-dev-client (dev)
│   │
│   └── admin/           # React 18 + Vite 5 + TypeScript (PWA)
│       ├── Routing:     React Router 6
│       ├── State:       Zustand + TanStack Query
│       ├── UI:          Tokens from @cctv/ui-tokens; Tailwind CSS (token-mapped)
│       ├── PWA:         vite-plugin-pwa + Workbox (offline cache, background sync)
│       ├── Charts:      Recharts / Tremor
│       └── Build:       Static assets → Oracle Object Storage / CDN
│
├── packages/            # Internal libraries (workspace:* dependencies)
│   ├── api-client       # Generated from OpenAPI 3.1 (orval)
│   ├── shared-types     # Zod schemas + branded types (Money, Length, Temp, etc.)
│   ├── ui-tokens        # Design tokens (JSON + TS); contrast + design scan scripts
│   ├── config           # Zod-validated env; feature flags
│   ├── db-schema        # Prisma 5 client + migrations + seed
│   ├── auth-utils       # JWT (jose), device identity, app lock, crypto
│   ├── sync-engine      # Outbox, pull/push, conflict resolution, attachment sync
│   ├── equipment-core   # Search, filters, provenance, compatibility engine
│   ├── report-core      # PDF templates, bilingual renderer, metadata scrub
│   ├── coverage-core    # DORI/IEC 62676-4, camera placement, exports
│   ├── sizing-core      # Bandwidth, storage, PoE, power, cable calculators
│   ├── quote-core       # BOM, ETB pricing, quote PDF, versioning
│   ├── commission-core  # Checklists, evidence, sign-off, test vectors
│   └── identification-core # QR/barcode/OCR resolver, confidence scoring
│
├── tools/
│   ├── import-scripts   # ch-bas v2.38.0 importer (dry-run, quarantine, rollback)
│   ├── spike-runners    # Reproducible spike scripts
│   └── generators       # OpenAPI→client, Prisma→Zod, tokens→platform
│
├── infra/
│   ├── docker           # Postgres 16, Redis 7, MinIO, Mailpit (local)
│   ├── terraform        # Oracle Always Free (Autonomous DB, Compute, OCI Object Storage)
│   └── k8s              # Helm charts (pilot → prod)
│
└── .github/workflows/   # CI: lint, typecheck, test, build, security, licence, docs
```

### 3.3 Data Model Highlights (Prisma)

Key entities: `Organization`, `User`, `Job` (aggregate), `JobStageRecord`, `Survey`/`SurveyCameraPosition`,
`Design`/`DesignCamera`, `Quote`/`QuoteLine`, `Commission`, `Handover`, `Maintenance`, `Brand`, `EquipmentModel`,
`EquipmentSpec`, `ModelAlias`, `ModelSource`, `EquipmentRawRecord`, `EquipmentImportRun`, `EquipmentCatalogueVersion`,
`InstalledDevice`, `File`/`FileLink`, `AuditEvent`, `ChangeLog`, `IdempotencyKey`, `ProcessedSyncOperation`,
`FeatureFlag`.

Tenant isolation: every table has `organizationId`; RLS policies in Postgres; mobile store partitioned by org.

---

## 4. Design System (Binding Contract)

### 4.1 Visual Tokens (Accent B — Instrument Blue)

| Mode  | Brand              | Hover              | On-Brand  | Surface Base | Text Primary       | Border Control     |
| ----- | ------------------ | ------------------ | --------- | ------------ | ------------------ | ------------------ |
| Light | `#1F5C8B` (7.09:1) | `#17466B` (8.43:1) | `#FFFFFF` | `#FFFFFF`    | `#0A0A0A` (19.5:1) | `#D4D4D4` (3.11:1) |
| Dark  | `#7FB3D9` (8.82:1) | `#9AC4E4` (7.12:1) | `#0A0A0A` | `#0A0A0A`    | `#FAFAFA` (18.9:1) | `#404040` (3.11:1) |

**Narrow margins documented:** `--text-3` 4.52:1, `--danger` 4.51:1 on light; `--border-control` 3.11:1 dark.

### 4.2 Typography

- **Latin:** Inter (400/500/600/700)
- **Ethiopic:** Noto Sans Ethiopic (OFL-1.1, pinned upstream release)
- **Mono:** JetBrains Mono
- **Scale:** 12/14/16/18/20/24/30/36; line-height 1.25/1.5/1.75

### 4.3 Spacing & Radius

- **Unit:** 4dp; scale 0–96dp
- **Radius:** 0/4/8/12/16/9999

### 4.4 Banned Patterns (enforced by ESLint + design scan)

- ❌ Gradients, pills/badges/chips, emoji, side stripes, card overload shadows
- ❌ Hardcoded hex colors, px spacing, px font-size, font-family
- ✅ Token-only; accent B only; pure-neutral surfaces

### 4.5 Accessibility Gates

- Contrast ≥ 4.5:1 (AA body), 3:1 (AA large/UI)
- Touch targets ≥ 48dp
- TalkBack / VoiceOver labels on every interactive element
- 100% / 200% font scaling test (Amharic + Latin)
- RTL-aware layout (Amharic is LTR but numbers/units need care)

---

## 5. Internationalization & Localization

| Aspect          | Specification                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------- |
| **Languages**   | English (en) + Amharic (am) — both LTR                                                                        |
| **Currency**    | ETB only; integer minor units (cents) — **never float**                                                       |
| **Timezone**    | Storage: UTC; Display: Africa/Addis_Ababa (UTC+3, no DST)                                                     |
| **Units**       | Metric only (mm, m, kg, °C, Mbps, TB) — no imperial                                                           |
| **Date/Number** | ICU formatting per locale; Amharic digits (፩፪፫…) optional                                                     |
| **Translation** | All strings in `i18n` packages; keys namespaced by feature; human review required for Amharic technical terms |
| **PDF Fonts**   | Noto Sans Ethiopic (OFL-1.1) embedded; Latin fallback Inter                                                   |

---

## 6. Equipment Intelligence (ch-bas v2.38.0)

### 6.1 Source

- **Repository:** `ch-bas/cctv-camera-database`
- **Tag:** `v2.38.0` (commit `41d32787190c409b3be7c9d5da59aaf0a3cf3908`)
- **License:** CC0-1.0 per `LICENSE`/`package.json`; GitHub metadata `NOASSERTION`; trademarks remain with manufacturers
- **Status:** Release integrity verified; import **blocked** pending OD-011/B-009 legal review

### 6.2 Measured Data Quality

| Metric                        | Value                                                                  |
| ----------------------------- | ---------------------------------------------------------------------- |
| Cameras                       | 30,218 across 239 brands                                               |
| Recorders (NVR/DVR/hybrid)    | 4,544 across 97 brands                                                 |
| Schema gap                    | Published schema rejects 26,234/30,218 (3 generated fields undeclared) |
| Source-empty cameras          | 24 (Bosch, Cohu, EverFocus, HOLOWITS)                                  |
| Camera/recorder ID collisions | 2 (`escam-pvr601`, `escam-pvr602`)                                     |
| Duplicate brand+model         | 1 group (RVi) — conflict queue                                         |
| Recorder-like cameras         | 10 (7 ESCAM PVR + 3 Avtron) — classification review                    |
| Strict calculation readiness  | 9,357 (30.96%) meet core + provenance + strict focal/FOV/IP            |

### 6.3 Free-Text Allow-List (Calculation-Ready Only)

| Field         | Allowed Form                                                | Coverage                     |
| ------------- | ----------------------------------------------------------- | ---------------------------- |
| Field of view | Explicit horizontal single/range (`horizontal`/`horiz`/`h`) | 12,698 / 23,006 (55.19%)     |
| Temperature   | Pure numeric range `low to high`, −80…100°C                 | 25,174 clean / 25,921 filled |
| Dimensions    | Clean 3-axis mm, diameter+axis, axis-labelled 3-axis        | 17,435 / 24,051 (72.49%)     |
| Lens          | Single focal or explicit range mm                           | 23,033 / 26,605 (86.57%)     |
| IP rating     | Single `IP[0-6][0-9]`                                       | 23,790                       |
| IK rating     | Single `IK00`–`IK11`                                        | 10,281                       |

### 6.4 Credential Scan Finding

Targeted pattern scan found credential-related text in:

- `configs`: 372 camera records (RTSP templates with `{user}:{pass}`, setup notes)
- `features`: 29 camera + 3 recorder records ("No default passwords" claims)
- `release_notes`: 11 camera records
- `community_notes`: 2 camera records

**Action:** `configs` and narrative fields withheld from public output; positive public-field allow-list enforced;
credential scan runs on every import.

---

## 7. Offline-First Sync Architecture

### 7.1 Principles

- Every create/update → outbox (SQLite) → background push
- Reads from local SQLite (optimistic UI)
- Pull/push on connectivity change, app foreground, manual trigger
- Per-entity conflict policy:
  - **Manual:** job, stage, survey, design, quote, commission, handover, maintenance
  - **Server-wins:** equipment, file, user, organization
  - **Client-wins:** (none by default)
- Idempotency keys on every mutating request
- Attachment queue: photo/video/signature → signed S3 URL → background upload with progress

### 7.2 Conflict Resolution UI

- Conflict detected → local diff vs server → technician chooses: local / server / merged
- Money/gates/evidence **never** auto-merge
- Resolution recorded in `sync_conflicts` + `audit_events`

---

## 8. Security & Privacy

### 8.1 Threat Model (STRIDE)

- **Spoofing:** Device challenge/response (WebAuthn-ready); JWT HS256; short access TTL (15m)
- **Tampering:** Outbox signing (HMAC); HTTPS everywhere; signed S3 URLs; audit log append-only
- **Repudiation:** `audit_events` + `change_log` per org; traceId on every request
- **Information Disclosure:** RLS in Postgres; tenant-scoped API; no camera creds in MVP; metadata scrub on PDF
- **DoS:** Rate limiting per org/user; outbox batch limits; Oracle Free Tier quotas monitored
- **Elevation:** RBAC (tech/manager/admin); feature flags; admin PWA separate origin

### 8.2 Data Protection

- **Local:** SQLite unencrypted (OS sandbox); SQLCipher spike planned; app lock (biometric/PIN); auto-lock timeout
- **Transit:** TLS 1.2+; certificate pinning spike
- **Rest:** PostgreSQL TDE (Oracle Autonomous); MinIO SSE-S3; secrets in Vault/OCI Vault
- **Retention:** Job data 7y; audit 10y; files 3y; sync ops 90d; config per org

### 8.3 Ethiopian Legal

- PDPP (Proclamation 1294/2022) compliance: consent, data subject rights, localization (Oracle Johannesburg region),
  DPIA for pilot
- Cross-border: Oracle SA region; contract clauses for data transfer
- NDAA field stored but **not displayed** without legal approval

---

## 9. CI/CD Pipeline

### 9.1 CI (Every PR)

```yaml
install → lint → typecheck → test:unit → design-check (contrast + banned patterns)
→ test:integration (Postgres/Redis/MinIO) → security-scan (npm audit, Snyk, TruffleHog)
→ licence-check (approved: MIT, Apache-2.0, BSD, ISC, CC0, OFL, Unlicense, Zlib, Python-2.0)
→ docs-links → build
```

### 9.2 Release (Tag push `v*`)

```yaml
build → test → changeset version → publish packages (npm) → EAS Build Android APK (signed) → Build Admin PWA → GitHub
Release (APK + PWA zip)
```

### 9.3 Quality Gates

- Unit tests ≥ 90% domain logic (money, sizing, coverage, stage gates, conflicts)
- Contract tests: generated client ↔ OpenAPI; Prisma ↔ Zod
- Integration tests hit real Postgres/Redis/MinIO
- Offline/online sync chaos test per piece
- Amharic + English screenshots 100%/200%; contrast pass
- Design scan: tokens only, no banned patterns, accent B only
- Security scan: no secrets, no `eval`, no unsafe HTML, deps clean

---

## 10. Implementation Guide — 16 Pieces

| Piece  | Name                            | Depends On         | Key Deliverable                                                                                |
| ------ | ------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------- |
| **0**  | Scaffold & Gates                | Direction approval | pnpm workspace, Turbo, CI, `ui-tokens` + contrast gate, Husky, changesets                      |
| **1**  | Auth & Device Identity          | 0                  | Register/login, JWT+refresh, device challenge, secure storage, app lock                        |
| **2**  | Offline SQLite + Outbox         | 0, 1               | SQLite schema, outbox, CRUD, conflict policy, idempotency, attachment queue                    |
| **3**  | API Contract & NestJS Backend   | 0, 1               | OpenAPI 3.1, NestJS modules, Prisma+Postgres, Zod validation, RBAC, audit                      |
| **4**  | Equipment Import & Catalogue    | 0, 3, OD-011/B-009 | Importer dry-run→staging→quarantine→curator→publish v1; search/filters/provenance              |
| **5**  | Job File (Lead→Survey)          | 1, 2, 3            | Create lead, assign tech, offline survey form, stage gate to Design                            |
| **6**  | Coverage Design (DORI/IEC)      | 2, 3, 4            | Floor plan import, camera placement, auto-calc, PDF export                                     |
| **7**  | Sizing Calculators              | 2, 3, 4            | Bandwidth, storage, PoE, power, cable — unit tests vs vendor specs                             |
| **8**  | Bilingual Quote Builder         | 3, 4, 6, 7         | BOM from design+sizing, ETB line items, tax, discount, bilingual PDF                           |
| **9**  | Install Pack & Commissioning    | 2, 3, 5            | Checklists, evidence capture (photo/video/signature), sign-off, test vectors                   |
| **10** | Handover & Maintenance          | 2, 3, 9            | Asset register (QR), maintenance plans/visits/findings, reminders, reports                     |
| **11** | Identification (QR/Barcode/OCR) | 2, 4               | Resolver pipeline, confidence, candidate UI, offline cache                                     |
| **12** | Admin PWA                       | 3, 4               | Org/users, job dashboard, equipment curation, report review, audit log                         |
| **13** | Report Worker (PDF/Ethiopic)    | 3, 8, 9            | Playwright Chromium worker, templates, bilingual, photos, signatures, metadata scrub           |
| **14** | Sync Hardening & Conflict UI    | 2, 5–11            | Per-entity policy, tombstones, reopen/terminate, conflict injection tests                      |
| **15** | PWA Companion (iPhone)          | 1, 3, 12           | Installable, offline read-only job view, equipment search, quote preview, limitation messaging |
| **16** | Hardening & Pilot Prep          | All                | SQLCipher spike, secret scan, licence audit, load test, backup/restore, RPO/RTO sign-off       |

**Each piece merges only when DoD passes:** unit≥90%, contract tests, integration tests, offline sync test, Amharic
screenshots 100%/200%, design scan, security scan, docs updated.

---

## 11. VS Code Extension Research — Mobile UI Preview + MCP

### 11.1 Requirements

- Live preview of Expo/React Native app UI during development
- Works with Expo 50 + React Native 0.73 + TypeScript
- Supports Amharic font rendering preview (Noto Sans Ethiopic)
- MCP (Model Context Protocol) server integration for AI agents to:
  - Inspect component tree / props / state
  - Trigger navigation / interactions
  - Capture screenshots for design review
  - Read console logs / Metro bundler output

### 11.2 Candidate Extensions (Evaluated)

| Extension                          | Status           | Notes                                                                                                                                                                                                         |
| ---------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Expo Tools (official)**          | ✅ Best bet      | VS Code extension by Expo; shows device logs, Metro status, element inspector via `expo-dev-client`; supports custom dev client on device/emulator; no native MCP but exposes APIs via VS Code extension host |
| **React Native Tools (Microsoft)** | ✅ Mature        | Debugger, element inspector, Metro integration; works with Hermes; can attach to Expo via `expo start --dev-client`; used by many teams                                                                       |
| **Expo Go Preview (community)**    | ⚠️ Limited       | Renders in VS Code webview via `expo-web`; no native modules (camera, sqlite, secure-store won't work); not suitable for our stack                                                                            |
| **Mobile Canvas (unofficial)**     | ❌ Not found     | No such extension in marketplace; likely confusion with "React Native Skia Canvas" or "Expo Preview"                                                                                                          |
| **Reactotron**                     | ✅ Complementary | Standalone desktop app (not VS Code); inspects state, API calls, sagas; can connect to Expo; no MCP                                                                                                           |

### 11.3 Recommended Setup

**Primary:** **Expo Tools (official) + React Native Tools**

- Install both in VS Code
- Run `expo start --dev-client` with custom development build (`expo-dev-client`)
- Use physical Android device or emulator (API 34+)
- Element inspector works via Chrome DevTools protocol
- Metro logs, console, network in VS Code output panel

**MCP Integration Strategy:**

1. **MCP Server for Expo/React Native** (to be built as `tools/mcp-expo-server`):

   ```typescript
   // Exposes via MCP:
   - getComponentTree(screenName) → JSON hierarchy with props
   - inspectElement(elementId) → props, state, styles (token references)
   - navigate(screen, params) → triggers navigation via dev client
   - captureScreenshot() → base64 PNG via expo-camera/ViewShot
   - getMetroLogs() → recent bundler output
   - runCommand(command) → e.g., "reload", "shake", "toggle-element-inspector"
   ```

2. **Transport:** WebSocket (localhost) between MCP server and Expo dev client (using `expo-dev-client` custom protocol)

3. **Agent Usage:** AI agent connects to MCP server → can "see" UI, navigate, verify Amharic rendering, check token
   compliance, capture design review screenshots

### 11.4 Action Items for You

1. **Install in VS Code:**
   - `Expo Tools` (by Expo)
   - `React Native Tools` (by Microsoft)
   - `Error Lens` (inline errors)
   - `Prettier` + `ESLint` (already in workspace)

2. **Create custom dev client:**

   ```bash
   cd apps/mobile
   npx expo install expo-dev-client
   eas build --profile development --platform android
   # Install resulting .apk on your test device
   ```

3. **MCP Server** — I'll scaffold `tools/mcp-expo-server` in Piece 0 so agents can connect from Day 1.

---

## 12. Resource Register (What We Have / Need)

| Resource                                                                                          | Status                                                        | Notes                                                                                         |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Master prompt + 17-page PDF                                                                       | ✅ In repo                                                    | Source of truth                                                                               |
| Requirements / Design / Architecture / ERD / API / Sync / Security / Privacy / Test / Build / Ops | ✅ In `docs/`                                                 | All Proposed; review before scaffold                                                          |
| ADRs (22)                                                                                         | ✅ In `docs/adr/`                                             | 4 Accepted (owner direction), 1 Blocked, rest Proposed                                        |
| Accent B tokens                                                                                   | ✅ In `DESIGN.md` + `ui-tokens`                               | Need contrast gate pass                                                                       |
| PDF/Ethiopic spike evidence                                                                       | ✅ `docs/testing/phase-0-pdf-ethiopic-spike.md`               | ARM64, real template, Amharic review pending                                                  |
| Equipment v2.38.0 spike evidence                                                                  | ✅ `docs/testing/phase-0-equipment-data-spike.md`             | Contract + fixtures in `docs/04-engineering/` + `spikes/phase-0/equipment-data/fixtures.json` |
| Equipment import contract                                                                         | ✅ `docs/04-engineering/equipment-import-contract-v2.38.0.md` | Proposed; blocked by OD-011/B-009                                                             |
| Noto Sans Ethiopic (OFL-1.1)                                                                      | 🔲 Need upstream release pinned                               | `apps/mobile/assets/fonts/`, `apps/admin/public/fonts/`                                       |
| ch-bas release assets                                                                             | ✅ Downloaded + hashed in `/tmp/opencode/cctv-db/release/`    | Import script fetches from GitHub Releases                                                    |
| Oracle Always Free tenancy                                                                        | 🔲 Not provisioned                                            | `infra/terraform` ready; needs account                                                        |
| Android signing / EAS                                                                             | 🔲 Not configured                                             | `eas.json` + credentials after Direction approval                                             |
| Real Android device (API 34+)                                                                     | 🔲 Needed for Piece 2, 11, 13, 15                             | Budget/procure                                                                                |
| Real iPhone (iOS 17+)                                                                             | 🔲 Needed for Piece 15                                        | Budget/procure                                                                                |
| Amharic technical reviewer                                                                        | 🔲 Not recruited                                              | Required for Piece 1, 8, 13                                                                   |
| Ethiopian legal/privacy counsel                                                                   | 🔲 Not engaged                                                | Required before pilot data                                                                    |
| Email/SMS provider                                                                                | 🔲 Not selected                                               | Required for Piece 1 (verification)                                                           |
| Pilot customers + consent                                                                         | 🔲 Not recruited                                              | Required for pilot phase                                                                      |

---

## 13. Risk & Mitigation (Top 5)

| Risk                                      | Likelihood | Impact                  | Mitigation                                                                        |
| ----------------------------------------- | ---------- | ----------------------- | --------------------------------------------------------------------------------- |
| OD-011/B-009 delays equipment import      | High       | Blocks Piece 4, 6, 7, 8 | Build Pieces 1–3, 5 without catalogue; manual equipment entry fallback            |
| ARM64 PDF worker slower / memory pressure | Medium     | Delays Piece 13         | Spike early on Oracle ARM64; fallback to `@react-pdf/renderer` for simple reports |
| Amharic rendering bugs at 200%            | Medium     | Blocks pilot            | Font spike (Piece 0.5); test on real device before Piece 1                        |
| Offline sync conflict on money/gates      | Low        | Data corruption         | Strict per-entity policy (Piece 2); chaos tests in CI; manual resolution UI       |
| Oracle Free Tier quota exceeded           | Low        | Pilot outage            | Terraform monitors; alert at 70%; paid upgrade path documented                    |

---

## 14. Approval Checklist (Your Sign-Off Required)

Before we create the GitHub repo and start Piece 0:

- [ ] **Direction approved** — Product vision, 13 capabilities, phased scope, non-goals
- [ ] **Accent B (Instrument Blue) approved** — Tokens in `DESIGN.md` §1.2, `packages/ui-tokens/tokens.json`
- [ ] **Tech stack accepted** — Expo/RN/Android, NestJS/Postgres/Prisma, React/Vite/PWA, pnpm/Turborepo
- [ ] **Architecture decisions accepted** — ADRs 0002–0014, 0019 (see §3.1)
- [ ] **Design system rules accepted** — Token-only, no gradients/pills/emoji, pure-neutral, accent B only, Amharic LTR
- [ ] **Quality gates accepted** — Bilingual day 1, ETB cents, UTC/ET, metric, no creds, provenance, offline-first,
      tenant isolation, audit trail, accessibility, design scan
- [ ] **Equipment import policy accepted** — Pinned v2.38.0, contract + fixtures, legal gate OD-011/B-009, credential
      scan, withheld fields
- [ ] **Implementation guide accepted** — 16 pieces, dependencies, DoD, first sprint plan
- [ ] **VS Code setup acknowledged** — Expo Tools + React Native Tools + custom dev client + MCP server plan
- [ ] **Resource gaps acknowledged** — Oracle tenancy, Android signing, devices, reviewers, legal, pilot customers

---

## 15. Next Steps After Your Approval

1. **Create GitHub repo** (private) → push this monorepo scaffold
2. **Configure secrets** — `TURBO_TOKEN`, `EXPO_TOKEN`, `ANDROID_KEYSTORE_BASE64`, `EAS_PROJECT_ID`, `SNYK_TOKEN`,
   `NPM_TOKEN`
3. **Run Piece 0 sprint (5 days):**
   - `pnpm install` → CI green
   - `pnpm check:contrast` → passes (accent B)
   - `pnpm check:design` → passes (no banned patterns)
   - Scaffold `apps/mobile` (Expo + `expo-dev-client`) + `apps/admin` (Vite PWA)
   - `pnpm db:generate` → `pnpm db:migrate` against local Postgres (Docker)
   - Build **Today reference screen** with 100%/200% Amharic contrast check
   - Scaffold `tools/mcp-expo-server` for agent UI inspection
4. **Piece 1** — Auth & Device Identity
5. **Piece 2** — Offline SQLite + Outbox (requires real Android device)
6. Continue sequentially per Implementation Guide

---

**This specification is complete and frozen for the blueprint phase. Your approval authorizes GitHub repo creation and
Piece 0 sprint start.**
