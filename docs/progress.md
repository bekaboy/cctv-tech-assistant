# Progress Ledger

**Project:** CCTV Technician Assistant  
**Phase:** 0 - discovery, requirements, design, architecture, build preparation, Piece 0 reference UI, and the first
local job-file shell  
**Last updated:** 2026-12-11  
**Overall state:** Monorepo scaffold and documentation blueprint; Piece 0 Today reference and a local-only job-file
shell exist in the Expo app. CI runs `48547976361` (`dcefb3e`) and `48548889371` (`50bb168`) passed all 12 jobs. EAS
build `40ae15cc` produced the first signed APK (versionCode 10) from `4db2bb8`; its SHA-256 is recorded, but `apksigner`
verification and emulator installation are still pending. No API, admin UI, or real-device validation exists.

---

## 1. Status at a glance

| Area                              | State                                                                                                     | Evidence                                                                                                                                              |
| --------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Master prompt and PDF read        | Complete                                                                                                  | Both source files inspected in repository                                                                                                             |
| Environment audit                 | Complete                                                                                                  | Default Node.js `v26.7.0`; Expo SDK 50 commands pinned to Node `v20.20.2`; pnpm `12.21.0`                                                             |
| Product blueprint                 | Complete for review                                                                                       | 13 capabilities, job-file model, hero flow, phases                                                                                                    |
| Core documentation                | Written                                                                                                   | README + product, design, architecture, build plan                                                                                                    |
| Design contract                   | Direction approved in conversation; Piece 0 reference UI implemented; signature pending                   | `DESIGN.md`, `ui-execution-spec.md`, `packages/ui-tokens/tokens.json`, `docs/evidence/piece-0/`                                                       |
| Governance docs                   | Written                                                                                                   | Decisions, traceability, progress                                                                                                                     |
| Research notes                    | Written; re-verify before use                                                                             | 10 dated notes under `docs/research/`                                                                                                                 |
| ADRs                              | Written; not ratified                                                                                     | 22 records; most Proposed, four Accepted as owner direction with signature pending, one Blocked                                                       |
| ERD/API/sync/security detail      | Written; proposed; Prisma schema and initial migration exist; no API                                      | Dedicated documents plus `packages/db-schema/prisma/schema.prisma`; no OpenAPI or NestJS app                                                          |
| Engineering/operations/checklists | Written; proposed                                                                                         | Build plan, conventions, runbook, phase gates                                                                                                         |
| Application code                  | Piece 0 reference plus local job-file shell (web-verified, native bundled); packages/admin/API incomplete | `apps/mobile/src/AppShell.tsx`, `src/domain/job.ts`, `src/data/`, `src/screens/`; admin has config only; no API                                       |
| Phase 0 spikes                    | PDF/Ethiopic and equipment-data spikes executed on x86_64; on-device spikes not started                   | [PDF evidence](testing/phase-0-pdf-ethiopic-spike.md); [equipment evidence](testing/phase-0-equipment-data-spike.md); real hardware still unavailable |
| Build/release evidence            | Web export and Android JS bundle succeed; EAS install/asset failures fixed; native APK retry pending      | Local `pnpm build` 15/15; Android embed bundle 3.3 MB; 9 job-shell screenshots; no signed artifact yet                                                |
| Dependency audit                  | 84 advisories (4 critical) in the Expo SDK 50 tree; CI audit is advisory                                  | `pnpm audit`, 2026-12-09; Expo upgrade deferred                                                                                                       |
| Agent tooling                     | Local read-only Expo MCP server scaffolded and smoke-tested; live preview tools deferred                  | `tools/mcp-expo-server/`; `pnpm --filter @cctv/mcp-expo-server verify`                                                                                |
| Pilot readiness                   | Not started                                                                                               | Blocked by legal, devices, accounts, reviewers, hosting confirmation                                                                                  |

---

## 2. Completed in this phase

### 2.1 Discovery

- Read the complete 17-page master specification.
- Read the master AI coding-agent prompt.
- Inspected the repository: only the master prompt and PDF were present.
- Checked local tool availability: Node.js and pnpm are installed.
- Confirmed no git repository, monorepo, app code, docs, migrations, or tests existed before this documentation work.
- Consolidated the owner direction: technician-first job file, Android native first, iPhone PWA companion, native iOS
  deferred, payments deferred, organization seats, same ETB price everywhere, Oracle Free Tier pilot, manual
  CBE/Telebirr first when payments resume, Chapa later.

### 2.2 Product definition

- Defined the connected job file from Lead through Maintain.
- Defined stage gates and exception handling.
- Defined the beachhead hypothesis and primary/secondary users.
- Defined 13 differentiated capabilities and MVP/v1.1/later boundaries.
- Defined the MVP hero flow: survey -> coverage design -> sizing -> bilingual quote, with lightweight commissioning and
  handover.
- Excluded live VMS, full accounting, marketplace, AI chatbot, native iOS MVP, and payments.

### 2.3 Documentation created

| File                                                       | Purpose                                                                                                             |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `README.md`                                                | Product orientation, status, decisions, stack, roadmap, quality gates                                               |
| `DESIGN.md`                                                | Binding Direction, token contract, accent candidates, banned patterns, UI build gate                                |
| `docs/README.md`                                           | Documentation map and rules                                                                                         |
| `docs/01-product/app-requirements.md`                      | Users, job-file model, numbered requirements, acceptance criteria, risks                                            |
| `docs/02-design/app-design.md`                             | IA, navigation, screen map, bilingual/offline UX, admin/report design                                               |
| `docs/02-design/ui-execution-spec.md`                      | Screen-by-screen execution, components, states, accessibility, QA gate                                              |
| `docs/03-architecture/app-architecture.md`                 | Context, modules, data model, API, sync, security, deployment, testing                                              |
| `docs/03-architecture/database-erd.md`                     | Proposed tables, relationships, constraints, indexes, retention                                                     |
| `docs/03-architecture/api-contract.md`                     | Proposed resource map, errors, authz, idempotency, rate limits                                                      |
| `docs/03-architecture/sync-protocol.md`                    | Outbox, push/pull, conflicts, attachments, test vectors                                                             |
| `docs/04-engineering/build-plan.md`                        | Phased build sequence and repository integration                                                                    |
| `docs/04-engineering/equipment-import-contract-v2.38.0.md` | Proposed release-specific import, quarantine, publication, and credential-scan contract                             |
| `spikes/phase-0/equipment-data/fixtures.json`              | Synthetic 20-case contract fixture set (not executed by an importer)                                                |
| `docs/04-engineering/repository-conventions.md`            | Branching, code style, package boundaries, release rules                                                            |
| `docs/05-operations/runbook.md`                            | Pilot deployment, backup, incidents, routine operations                                                             |
| `docs/06-checklists/phase-gates.md`                        | Phase, feature, bilingual, security, release gates                                                                  |
| `docs/security/threat-model.md`                            | Assets, actors, STRIDE, abuse cases, control-to-test map                                                            |
| `docs/security/privacy-model.md`                           | Data map, consent, retention, processors, legal questions                                                           |
| `docs/testing/test-strategy.md`                            | Test layers, IDs, domain/security/sync/device matrix, release evidence                                              |
| `docs/testing/phase-0-pdf-ethiopic-spike.md`               | Executed PDF/Ethiopic spike: environment, commands, results, limitations                                            |
| `docs/testing/phase-0-equipment-data-spike.md`             | Executed equipment-data spike: checksums, schema gap, duplicates, provenance, strict free-text profile, limitations |
| `docs/assumptions-and-open-decisions.md`                   | Decisions, assumptions, blockers, conflicts, approval log                                                           |
| `docs/requirements-traceability.md`                        | Spec-to-requirement-to-design-to-architecture mapping                                                               |
| `docs/research/README.md`                                  | Source register, research protocol, evidence gaps                                                                   |
| `docs/adr/README.md`                                       | ADR lifecycle, template, and index of 22 records                                                                    |
| `docs/skills/README.md`                                    | Skill/MCP policy and resource plan                                                                                  |
| `docs/progress.md`                                         | This ledger                                                                                                         |

### 2.4 ADR set

| ADR  | Topic                                | Status                                                                                |
| ---- | ------------------------------------ | ------------------------------------------------------------------------------------- |
| 0001 | Monorepo and package boundaries      | Proposed                                                                              |
| 0002 | Android-first with PWA companion     | Accepted owner direction; signature pending                                           |
| 0003 | NestJS modular monolith              | Proposed                                                                              |
| 0004 | PostgreSQL + Prisma migrations       | Proposed                                                                              |
| 0005 | Job-file aggregate and stage machine | Proposed                                                                              |
| 0006 | Offline SQLite/outbox/conflicts      | Proposed                                                                              |
| 0007 | Auth, sessions, device identity      | Proposed                                                                              |
| 0008 | Entitlements now, payments deferred  | Accepted owner direction; signature pending                                           |
| 0009 | Oracle Always Free pilot             | Accepted owner direction; signature pending                                           |
| 0010 | Equipment import and provenance      | Proposed; v2.38.0 release integrity passed; contract/fixtures defined; import blocked |
| 0011 | PDF generation and Ethiopic fonts    | Proposed; x86_64 spike passed; ARM64/Amharic review pending                           |
| 0012 | Local data protection and app lock   | Proposed; security spike required                                                     |
| 0013 | No camera/NVR credentials in MVP     | Proposed                                                                              |
| 0014 | PWA companion scope                  | Accepted owner direction; implementation choice proposed                              |
| 0015 | Data residency and privacy review    | Blocked                                                                               |
| 0016 | Android direct distribution          | Accepted owner direction; operations proposed                                         |
| 0017 | API contract source of truth         | Proposed; spike required                                                              |
| 0018 | Admin support access                 | Proposed; privacy review required                                                     |
| 0019 | Token-only design system             | Proposed; accent B selected; Direction signature pending                              |
| 0020 | ONVIF/diagnostics boundary           | Proposed                                                                              |
| 0021 | Access-control deferral              | Proposed                                                                              |
| 0022 | Open-source adoption policy          | Proposed                                                                              |

### 2.5 Research incorporated

Dated notes now exist for:

- Repository survey and licence/adoption matrix.
- `ch-bas/cctv-camera-database` equipment intelligence, schema, QA, and provenance.
- PDF engines and Ethiopic font/shaping risks.
- Mobile platforms, Android distribution, and iPhone PWA limits.
- Oracle Always Free hosting constraints.
- Ethiopian privacy/data-protection questions.
- Payments deferral and future fraud controls.
- DORI 2014 vs IEC 62676-4:2025 coverage standards.
- Integration boundaries (ONVIF, RTSP, NetBox, VMS, access control).
- Agent tooling, skills, and MCP safety.

**Caveat:** all external claims, counts, versions, quotas, and provider capabilities must be re-verified before
implementation, import, or release. The notes record the access date and uncertainty; they are not release evidence.

### 2.6 Piece 0 reference UI

**Implemented (mobile web target):**

- Expo SDK 50 app with a token-only theme, bilingual English/Amharic copy, light/dark modes, and 100%/200% text scaling.
- `TodayScreen` reference composition with sample and empty states, the hairline survey tick signature, a text-and-dot
  sync signal, 48 dp touch targets, and live ETB/date formatting with `Africa/Addis_Ababa` display.
- Six Chromium screenshots under [`docs/evidence/piece-0/`](evidence/piece-0/): `en-100-light`, `am-100-light`,
  `am-200-light`, `en-100-dark`, `empty-en-100-light`, `en-100-wide`. All report `scrollWidth === innerWidth` at 360 px
  or 720 px and zero console errors.

**Mocked or sample:**

- Job rows, stage state, and sync state are sample data and are visibly labelled "Sample data".
- Actions that have no destination disclose "Piece 0 preview" rather than pretending to work.

**Not implemented or deferred:**

- Loading, error, offline, permission, pending, and success lifecycle states.
- Navigation, persistence, authentication, API, admin UI, real QR scan, and device-detail/install-guide flow.
- Real Android/iPhone validation, Amharic technical review, and a signed APK.

### 2.7 Local job-file shell

**Implemented and web-verified (native bundle builds; no device run yet):**

- Five-tab shell (`Today`, `Jobs`, `Equipment`, `Tools`, `More`) with a shared header,
  `Local only · Sync not configured` status, custom tab bar, and Android hardware-back handling.
- Local job store with SQLite DDL for customers, sites, jobs, stage events, audit events, outbox, and a reference
  counter. Web and tests use an explicitly non-durable session-memory store.
- Lead creation with Zod boundary validation, recorded consent, `expo-crypto` identifiers, a `CCT-####` reference from a
  SQLite counter, and reusable customer/site lookup.
- Lead → Survey is the only transition. The Lead gate checks customer, site, consent, and assignee. Survey and later
  gates stay locked and list the missing evidence.
- Job list with local search by reference, customer, or site; job detail with stage rail, gate checklist, activity, and
  a local-only note.
- Every local mutation writes an audit row and a queued outbox row. No sender exists, so nothing is described as
  pending, synced, or server-confirmed.
- Equipment and Tools show honest locked states. No catalogue or calculator is simulated.
- English and draft Amharic copy, light/dark themes, 100%/200% text scale. Nine screenshots under
  [`docs/evidence/job-shell/`](evidence/job-shell/); 15 layout checkpoints report no horizontal overflow and zero
  browser console errors.
- The Piece 0 reference remains reachable on web through `?state=sample` and `?state=empty`.

**Mocked or limited:**

- Web persistence is memory-only and is labelled as such. Android SQLite is implemented and bundled but not exercised on
  hardware.
- No authentication, organization, API, sync sender, camera, QR scan, or admin UI exists.
- Amharic is draft copy pending a fluent technical reviewer.
- No signed APK, checksum, or device installation evidence exists.

**Deferred:**

- Survey capture, design/coverage, sizing, quote, install, commissioning, handover, and maintenance.
- Sync/conflict handling, offline permission states, notifications, and report generation.
- Real-device accessibility, font, performance, and persistence validation.

---

## 3. Verification performed

| Check                             | Command/evidence                                                                                              | Result                                                                                                                                                                                                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Repository inspection             | `ls`, `find`                                                                                                  | Only master prompt and PDF present before docs                                                                                                                                                                                                                                 |
| Node.js version                   | `node --version`; Expo commands under pinned Node 20                                                          | Default `v26.7.0`; Expo SDK 50 gates run with `v20.20.2`                                                                                                                                                                                                                       |
| pnpm version                      | `pnpm --version`                                                                                              | `12.21.0`                                                                                                                                                                                                                                                                      |
| Python version                    | `python3 --version`                                                                                           | `3.14.8` (not a project dependency)                                                                                                                                                                                                                                            |
| GitHub metadata                   | GitHub REST API and raw licence/schema files                                                                  | Repository and licence facts recorded; counts/time-sensitive                                                                                                                                                                                                                   |
| Build                             | `pnpm build`                                                                                                  | 14/14 tasks successful, 2026-12-09                                                                                                                                                                                                                                             |
| Unit tests                        | `pnpm test:unit`                                                                                              | 14/14 tasks; mobile Jest 2 suites / 10 tests; admin has no test files                                                                                                                                                                                                          |
| Lint/type-check                   | `pnpm lint`; `pnpm typecheck`                                                                                 | 16/16 and 28/28 tasks successful, 2026-12-09                                                                                                                                                                                                                                   |
| Format check                      | `pnpm format:check`                                                                                           | All matched files use Prettier style                                                                                                                                                                                                                                           |
| Android build/install             | `eas build --platform android`                                                                                | First build failed at "Install dependencies"; no APK, no install test                                                                                                                                                                                                          |
| iOS/PWA test                      | `npx expo export --platform web`                                                                              | Web export succeeded to `apps/mobile/dist-web`; no deployed PWA or iPhone test                                                                                                                                                                                                 |
| Database migration                | **COMPLETED**                                                                                                 | Prisma schema validated, migration `20261208184848_init` applied to PostgreSQL                                                                                                                                                                                                 |
| Security scan                     | `pnpm audit`; CI secret scan                                                                                  | 84 advisories (4 critical) in Expo SDK 50 tree, audit advisory; TruffleHog configured; no security review                                                                                                                                                                      |
| Documentation link check          | `pnpm docs:links`                                                                                             | 121 unique file-target pairs; 0 missing                                                                                                                                                                                                                                        |
| PDF/Ethiopic spike                | Chromium 155 + Playwright 1.64 + Noto Sans Ethiopic; `pdfinfo`, `pdffonts`, `pdftotext`, `pdftoppm`, qpdf     | 32-camera sample: 5 pages, tagged, outline, embedded fonts, selectable Amharic, median 248 ms; 200% stack layout overflow-free; ARM64/reviewer pending                                                                                                                         |
| Equipment data spike              | GitHub release/raw downloads; SHA-256; JSON Schema Draft 2020-12 (`jsonschema 4.26.0`); Python strict parsers | All release/member digests match; 30,218 cameras, 4,544 recorders; published camera schema rejects 26,234 of its own records (three undeclared generated fields), extended schema passes all; 24 cameras without sources; 2 camera/recorder ID collisions; import not approved |
| Equipment contract fixtures       | `jsonschema 4.26.0` against pinned camera/NVR schemas                                                         | 20 synthetic cases; 19 schema-pass cases pass extended/published schemas; 1 intentionally invalid case fails as expected; no importer exists                                                                                                                                   |
| Equipment credential scan         | Targeted Python scan of `configs`/narrative strings                                                           | Credential-related text found in `configs`, `features`, `release_notes`, `community_notes`; values not reproduced; public-field allow-list added to contract                                                                                                                   |
| Monorepo scaffold                 | **COMPLETED**                                                                                                 | pnpm workspace, Turborepo, CI, ESLint/Prettier, TypeScript base, Husky, changesets, `.env.example`                                                                                                                                                                             |
| Design token contrast             | `pnpm check:contrast`                                                                                         | `checks=30 failures=0`; disabled text and control borders meet the documented non-text contrast thresholds                                                                                                                                                                     |
| Design scan                       | `pnpm check:design:all`                                                                                       | 15 files; all hard counts 0 (`colors` through `emoji`); PROOF 1 recorded in `DESIGN.md`                                                                                                                                                                                        |
| Piece 0 screenshots               | Playwright Core + Chromium 155                                                                                | 6 screenshots; `scrollWidth === innerWidth` at 360/720 px; zero console errors; Amharic 200% and dark included                                                                                                                                                                 |
| Infrastructure (PostgreSQL/Redis) | **COMPLETED**                                                                                                 | Docker Compose running on ports 5432/6380                                                                                                                                                                                                                                      |
| GitHub repo & secrets             | **COMPLETED**                                                                                                 | Repo `bekaboy/cctv-tech-assistant` created private; EAS project initialized; 5 secrets set; push receipt not yet verified                                                                                                                                                      |

No signed Android APK, deployed PWA, real-device validation, security review, or release success is claimed.

---

## 4. Known limitations of the current documentation

1. Requirements are a baseline for review, not a frozen contract.
2. ADRs are written but mostly Proposed; only owner direction is recorded, not formal signatures.
3. The ERD is proposed and not a full column-level dictionary; the initial migration exists but has not been reviewed
   against the full ERD.
4. The API contract is an outline; no OpenAPI document, NestJS app, or generated client exists.
5. The sync protocol is specified but has no executable contract or test suite; the `sync-engine` draft is archived
   under `packages/sync-engine/planned/` and is not wired in.
6. The threat model and privacy model are proposed and have not been reviewed by security counsel.
7. Research claims are dated but must be re-verified before import or release.
8. Amharic glossary and production copy are draft and unreviewed.
9. PWA scope and the PDF/Ethiopic engine need follow-up spikes; the equipment import profile still needs a dry-run
   importer and legal review.
10. Payment and native iOS requirements are intentionally deferred, not complete.
11. Piece 0 has one reference screen and six screenshots; no full flow, usability study, or real-device evidence exists.
12. No pilot customer, legal, provider, or store account is confirmed.
13. Dependency audit and secret scanning exist; no SBOM or verified licence scan exists. The Expo SDK 50 tree carries 84
    known advisories, so the audit is advisory until the Expo upgrade.

---

## 5. Blockers and decisions required

### Blocking implementation or pilot

| Blocker                                    | Needed from owner/external                                                                         | Affects                                         |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Signed Direction/ADR ratification          | Owner signature; Direction is approved in conversation only                                        | Contract freeze, ADR acceptance                 |
| Amharic technical reviewer                 | Recruit/schedule                                                                                   | Production localization and PDFs                |
| Legal/privacy review                       | Ethiopian counsel                                                                                  | Consent, retention, cross-border hosting, terms |
| Real Android/iPhone devices                | Budget/procure                                                                                     | Camera, offline, fonts, PWA, install/update     |
| Android signing/EAS toolchain              | Keystore exists in EAS cloud; install and JS-bundle failures fixed; native APK build retry pending | Signed APK and releases                         |
| Equipment source licence/version/trademark | Legal/data review (`OD-011`, `B-009`); release integrity passed, import not approved               | Catalogue import                                |
| Email/SMS provider                         | Select/approve                                                                                     | Verification, reset, reminders                  |
| Pilot customers/consent                    | Recruit                                                                                            | Field validation                                |
| Oracle tenancy/quota confirmation          | Provision/confirm                                                                                  | Pilot hosting                                   |
| PDF/Ethiopic spike                         | Engineering: x86_64 pass; ARM64, real template, and Amharic review pending                         | Handover reports                                |
| Device crypto/secure storage spike         | Engineering                                                                                        | Device registration                             |
| Production hosting/SLA/RPO/RTO             | Owner/ops                                                                                          | Paid launch                                     |

### Deferred, not blockers for current phase

- Payment provider/merchant onboarding.
- Native iOS/Apple account/TestFlight.
- Google Play listing.
- AI provider/corpus.
- Site Agent hardware.
- ONVIF/access-control hardware integration.

---

## 6. Next bounded task

**Recommended next task:** publish the current scaffold with verified evidence, then obtain a signed Android APK and
start the hero-flow foundation.

1. Confirm the CI run for the job-shell commit, including the documentation-job pnpm setup. Record any failing job and
   log; do not call CI green until the run completes successfully.
2. Retry the EAS Android build with the pinned Node 20.18.0/pnpm 9.0.0 profile and the linked
   `@react-native/assets-registry`. Record the exact stage and log if it fails. Do not claim an APK until a signed
   artifact and checksum exist.
3. When `adb` and an Android device or emulator exist, install the APK, exercise SQLite lead creation, the Lead → Survey
   transition, and restart persistence, then capture device evidence. Until then, keep the native path labelled
   unverified.
4. Extend the job shell with survey capture: template answers, site photos, service/retention notes, and unknowns, then
   implement the Survey gate. Keep Design and later gates locked.
5. Rotate the exposed Turbo/Expo tokens and confirm the new values are stored only in the approved secret locations.
6. Extend `tools/mcp-expo-server` with live component-tree, navigation, screenshot, and log tools only after a running
   app, device bridge, and safety review exist. The current server is static and read-only.
7. Execute the [v2.38.0 import contract](04-engineering/equipment-import-contract-v2.38.0.md) fixtures in an importer
   test suite and run the dry-run importer with quarantine, credential-scan, publish, and rollback evidence after
   OD-011/B-009 close. Do not publish a catalogue before then.
8. Complete the PDF/Ethiopic follow-up: ARM64 timing/memory, photos/signatures, upstream OFL font, metadata policy, and
   Amharic review.

**Do not treat the job shell as production UI:** survey and later stages are locked, sync does not exist, web storage is
memory-only, and no device has run the native SQLite path. **Do not collect real data until** the privacy package is
reviewed.

---

## 7. Work log

| Date       | Work                                                                                                     | Files/commands                                                                                                     | Result                                                                                                                                                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-07 | Read master prompt and full specification                                                                | `CCTV_Technician_Assistant_Master_AI_Coding_Agent_Prompt.md`, PDF text extraction                                  | Source baseline established                                                                                                                                                                                                          |
| 2026-12-07 | Audited repository and local toolchain                                                                   | `ls`, `find`, `node --version`, `pnpm --version`                                                                   | Empty project; Node/pnpm available                                                                                                                                                                                                   |
| 2026-12-07 | Consolidated initial research and product blueprint                                                      | Conversation/analysis                                                                                              | 13 capabilities, phases, risks, decisions                                                                                                                                                                                            |
| 2026-12-07 | Created core documentation                                                                               | README + docs files listed above                                                                                   | Blueprint for review                                                                                                                                                                                                                 |
| 2026-12-07 | Created decision/traceability/progress ledgers                                                           | `docs/assumptions-and-open-decisions.md`, `docs/requirements-traceability.md`, `docs/progress.md`                  | Governance baseline                                                                                                                                                                                                                  |
| 2026-12-07 | Added research/ADR/skills governance                                                                     | `docs/research/README.md`, `docs/adr/README.md`, `docs/skills/README.md`                                           | Source protocol, ADR backlog, agent policy                                                                                                                                                                                           |
| 2026-12-07 | Link-checked project docs                                                                                | Python relative-link scan                                                                                          | Earlier links resolved                                                                                                                                                                                                               |
| 2026-12-07 | Wrote dated research notes                                                                               | 10 files under `docs/research/`                                                                                    | Repository, equipment, PDF, platform, hosting, privacy, payments, coverage, integration, agent evidence recorded                                                                                                                     |
| 2026-12-07 | Wrote design Direction and execution contract                                                            | `DESIGN.md`, `docs/02-design/ui-execution-spec.md`                                                                 | Token-only system; accent later selected (D-016)                                                                                                                                                                                     |
| 2026-12-07 | Wrote ADR set                                                                                            | `docs/adr/0001`-`0022`                                                                                             | Decisions recorded; approvals pending                                                                                                                                                                                                |
| 2026-12-07 | Wrote architecture/security/test/ops detail set                                                          | ERD, API, sync, threat, privacy, test, build plan, conventions, runbook, phase gates                               | Proposed detail set complete                                                                                                                                                                                                         |
| 2026-12-07 | Reconciled design blueprint and indexes                                                                  | Removed banned patterns; updated README, docs index, ADR index, progress, decision log                             | Documentation consistent; 108 relative links resolve                                                                                                                                                                                 |
| 2026-12-07 | Selected accent B and verified token contrast                                                            | Python WCAG check; `DESIGN.md` §1.2; D-016                                                                         | All token pairs pass the gate; accent recorded                                                                                                                                                                                       |
| 2026-12-07 | Ran PDF/Ethiopic spike                                                                                   | `spikes/phase-0/pdf-ethiopic/`; Chromium, Playwright, Poppler, qpdf                                                | 32-camera sample passes shaping, embedding, selectable text, tagged/outline; median 248 ms; ARM64/reviewer pending                                                                                                                   |
| 2026-12-08 | Downloaded and checksum-verified pinned equipment release                                                | GitHub release/raw assets; SHA-256                                                                                 | 30,218 cameras/4,544 recorders; all asset and member digests match                                                                                                                                                                   |
| 2026-12-08 | Ran equipment schema and quality analysis                                                                | `spikes/phase-0/equipment-data/analyze.py`; jsonschema 4.26.0                                                      | Published schema gap, duplicates/collisions, provenance gaps, strict free-text profile; import not approved                                                                                                                          |
| 2026-12-08 | Wrote equipment spike evidence and reconciled governance docs                                            | Equipment spike doc, ADR-0010/index, progress, decisions, traceability, docs index, gates, test strategy, README   | Import stays Proposed/blocked; legal review remains open                                                                                                                                                                             |
| 2026-12-08 | Ran targeted credential scan on upstream narrative fields                                                | Python scan of camera/NVR strings                                                                                  | Credential-related text found in `configs`/narrative fields; no values reproduced; publication allow-list required                                                                                                                   |
| 2026-12-08 | Defined v2.38.0 import contract and synthetic fixtures                                                   | `docs/04-engineering/equipment-import-contract-v2.38.0.md`, `spikes/phase-0/equipment-data/fixtures.json`          | 20 cases; positive cases validate against pinned schemas; contract remains Proposed, no importer                                                                                                                                     |
| 2026-12-08 | Re-ran Markdown relative-link and consistency scans                                                      | Python link scan; targeted `grep` checks                                                                           | 156 occurrences / 132 file-target pairs resolve; no approved-import claim found                                                                                                                                                      |
| 2026-12-08 | Fixed Prisma schema validation errors (100+ index/unique syntax, enum values, missing reverse relations) | `packages/db-schema/prisma/schema.prisma`                                                                          | 100 errors fixed; schema validates                                                                                                                                                                                                   |
| 2026-12-08 | Applied initial database migration                                                                       | `pnpm db:migrate` with `20261208184848_init`                                                                       | Migration applied to PostgreSQL                                                                                                                                                                                                      |
| 2026-12-08 | Verified design token contrast gate & design scan                                                        | `pnpm check:contrast`, `pnpm check:design`                                                                         | Contrast 30/30; design scan clean                                                                                                                                                                                                    |
| 2026-12-08 | Verified documentation links                                                                             | `node scripts/check-links.cjs`                                                                                     | 143 occurrences / 121 file-target pairs resolve                                                                                                                                                                                      |
| 2026-12-08 | Updated progress, traceability, and README                                                               | `docs/progress.md`, `docs/requirements-traceability.md`, `README.md`                                               | All docs current                                                                                                                                                                                                                     |
| 2026-12-08 | Scaffolded pnpm/Turborepo workspace, mobile/admin apps, packages, CI, and Prisma schema                  | Workspace files, `.github/workflows/ci.yml`, `packages/db-schema/`                                                 | Scaffold present; admin remains config-only; API not created                                                                                                                                                                         |
| 2026-12-09 | Implemented Piece 0 Today reference screen                                                               | `apps/mobile/src/screens/TodayScreen.tsx`, theme, i18n, `App.tsx`                                                  | EN/AM, light/dark, 100%/200%, sample/empty, 48 dp targets                                                                                                                                                                            |
| 2026-12-09 | Captured six Piece 0 screenshots                                                                         | Playwright Core + Chromium 155                                                                                     | `scrollWidth === innerWidth` at 360/720 px; zero console errors                                                                                                                                                                      |
| 2026-12-09 | Exported mobile web build under Node 20                                                                  | `npx expo export --platform web --output-dir dist-web --clear`                                                     | `apps/mobile/dist-web` generated; not deployed                                                                                                                                                                                       |
| 2026-12-09 | Repaired TypeScript, package builds, auth-utils, ESLint, Prettier, and CI; ran all local gates           | `pnpm typecheck`, `lint`, `test:unit`, `build`, `format:check`, `check:contrast`, `check:design:all`, `docs:links` | 28/28, 16/16, 14/14 (10 mobile tests), 14/14, format clean, 30/0 contrast, 15-file scan 0, 121 link pairs                                                                                                                            |
| 2026-12-09 | Attempted first EAS Android build                                                                        | `eas build --platform android`                                                                                     | Failed at "Install dependencies"; no APK                                                                                                                                                                                             |
| 2026-12-09 | Marked Expo SDK 50 audit advisory in CI                                                                  | `.github/workflows/ci.yml`                                                                                         | 84 advisories (4 critical); secret scan remains blocking                                                                                                                                                                             |
| 2026-12-09 | Recorded Direction approval and updated evidence docs                                                    | `DESIGN.md`, `docs/assumptions-and-open-decisions.md`, `docs/progress.md`                                          | Conversation approval recorded; signature still pending                                                                                                                                                                              |
| 2026-12-09 | Scaffolded and smoke-tested read-only Expo MCP server                                                    | `tools/mcp-expo-server/`; `pnpm --filter @cctv/mcp-expo-server verify`                                             | 5 static tools pass; traversal rejected; live preview tools deferred                                                                                                                                                                 |
| 2026-12-10 | Diagnosed EAS dependency-install failure from the build log                                              | `eas build:view --json`, brotli build log                                                                          | Worker had Node 18.18.0/pnpm 8.9.2; repo requires >=20.10.0/>=9                                                                                                                                                                      |
| 2026-12-10 | Pinned EAS toolchain and direct-APK output                                                               | `apps/mobile/eas.json`                                                                                             | node 20.18.0, pnpm 9.0.0, internal distribution, `buildType: apk`; no APK yet                                                                                                                                                        |
| 2026-12-10 | Fixed clean-runner Prisma race and rewrote CI ordering                                                   | `turbo.json`, `.github/workflows/ci.yml`, `package.json`, `scripts/check-licences.mjs`                             | db:generate precedes typecheck and is uncached; build-first jobs; local typecheck 30/30, lint 29/29, tests 14/14, build 15/15; licence 937 packages / 5 exceptions / 0 denied                                                        |
| 2026-12-10 | Made Prisma output cache-safe and verified a clean build                                                 | `packages/db-schema/prisma/schema.prisma`, `src/client.ts`, `package.json`, `turbo.json`                           | Client generated to `packages/db-schema/generated/client` and cached with build; clean build 15/15, typecheck 30/30, lint 29/29                                                                                                      |
| 2026-12-10 | Added explicitly linked mobile deps for Metro bundling                                                   | `apps/mobile/package.json`, `pnpm-lock.yaml`                                                                       | `zod` 3.22.4 and `expo-asset` ~9.0.2; Android embed bundle builds (2.7 MB), no APK yet                                                                                                                                               |
| 2026-12-10 | Built the local job-file shell and bilingual navigation UI                                               | `apps/mobile/src/AppShell.tsx`, `domain/`, `data/`, `screens/`, `state/`, `components/`                            | Lead create/validate/gate/detail/list; 22/22 mobile tests; typecheck and lint clean; design scan 0/37; 15 web checkpoints no overflow; no device or APK                                                                              |
| 2026-12-10 | Diagnosed second and third EAS Gradle failures                                                           | EAS build logs `6a14eeea`, `faf0d00c`                                                                              | `expo-asset` then `@react-native/assets-registry` missing from the pnpm project node_modules; both linked explicitly; APK retry pending                                                                                              |
| 2026-12-10 | Captured job-shell browser evidence                                                                      | `docs/evidence/job-shell/`, Playwright + Chromium                                                                  | 9 screenshots; EN/AM, light/dark, 100%/200%, zero console errors; web memory store labelled non-durable                                                                                                                              |
| 2026-12-10 | Fixed the documentation-link job's missing pnpm setup                                                    | `.github/workflows/ci.yml`                                                                                         | pnpm installed before setup-node cache; actionlint clean; CI run `48547976361` passed all 12 jobs on `dcefb3e`                                                                                                                       |
| 2026-12-10 | Fixed release-bundle Babel resolution                                                                    | `apps/mobile/package.json`, `pnpm-lock.yaml`                                                                       | `babel-preset-expo@10.0.2` linked directly; Android embed bundle 3.3 MB / 27 assets; build 5 confirmed bundling passed                                                                                                               |
| 2026-12-10 | Diagnosed EAS build 5 SQLite download failure                                                            | `/tmp/opencode/eas-gradle-5.txt`                                                                                   | `:expo-sqlite:downloadSQLite` failed with `SocketException: Network is unreachable` reaching `sqlite.org`                                                                                                                            |
| 2026-12-10 | Forced IPv4 for Gradle dependency downloads                                                              | `apps/mobile/eas.json`                                                                                             | `JAVA_TOOL_OPTIONS`/`GRADLE_OPTS` set `preferIPv4Stack`; build 6 passed the SQLite download task                                                                                                                                     |
| 2026-12-11 | Removed dead native MMKV dependency after EAS build 6 CMake failure                                      | `apps/mobile/package.json`, `pnpm-lock.yaml`, EAS build log `58dee355`                                             | `:react-native-mmkv:configureCMakeRelWithDebInfo[arm64-v8a]` failed; package had zero imports; removed; 22/22 tests, typecheck, lint pass; build 7 launched as versionCode 9                                                         |
| 2026-12-11 | Diagnosed the CMake failure as a `JAVA_TOOL_OPTIONS` side effect and produced the first signed APK       | `apps/mobile/eas.json`, EAS build `40ae15cc`                                                                       | Removed `JAVA_TOOL_OPTIONS`, kept IPv4 in `GRADLE_OPTS`; build 8 FINISHED v10 on `4db2bb8`; APK 80,641,481 bytes, SHA-256 `4a536c2ddf6923f63faa8522612d11ceaa0f926de7f4fe00c92c71e23b1e644a`; apksigner and emulator install pending |

---

## 8. Reporting format for future sessions

At the end of every work session, append:

- Current phase.
- Completed items.
- Changed files/modules.
- Commands run and actual results.
- Screenshots/build artifacts if relevant.
- Known limitations.
- Security/payment blockers.
- Decisions required.
- Next bounded task.

Never report a successful build, test, deployment, or review unless the command/evidence actually exists.
