# Requirements Traceability

**Status:** Blueprint-level traceability plus Piece 0 reference UI, a partial local job-file shell, and local test
evidence. No product requirement is fully implemented or verified end to end; Phase 0 spike evidence, Piece 0
screenshots, and job-shell screenshots are linked where applicable.  
**Version:** 0.4  
**Date:** 2026-12-10

---

## 1. How to read this document

This matrix connects:

- Master specification sections and owner decisions.
- Numbered product requirements.
- Design screens/components.
- Architecture modules/data.
- Delivery phase and current status.

It is **not** a claim of completeness. Test-case IDs and evidence will be added when the repository and test suites
exist. At this stage:

- `SPECIFIED` - written in requirements/design/architecture.
- `PLANNED` - scoped for a phase but not built.
- `PARTIAL` - a reference slice exists, but the requirement or release gate is not met.
- `DEFERRED` - intentionally out of current scope.
- `BLOCKED` - external decision/dependency.
- `GAP` - requirement not yet fully specified or mapped.

No product requirement is `IMPLEMENTED` or `VERIFIED` end to end. Piece 0 is a reference UI slice, and the job shell is
a local-only partial slice, not a completed capability. Nothing in this matrix is marked `IMPLEMENTED`.

---

## 2. Master specification to product requirements

| Spec area                     | Master requirement                                                            | Requirement IDs                                                      | Design                             | Architecture                                 | Phase             | Status                                                                                 |
| ----------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------- | -------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| 1. Vision/outcomes            | Technician workspace, six-part promise, three pillars                         | JOB-001..014, IDN-001..012, EQP-001..014, COM-001..011, HND-001..011 | Today, Jobs, job file, report set  | Job aggregate, modules, report worker        | MVP+              | PARTIAL (local lead/survey-gate slice)                                                 |
| 2. Platforms                  | Android/iOS first-class; signed APK, TestFlight/App Store                     | PLT-001..011                                                         | Platform-specific notes            | Android app, PWA companion, release metadata | MVP / deferred    | CONFLICT, current scope: Android + PWA                                                 |
| 3. Bilingual                  | Amharic/English, typed resources, Ethiopic fonts, no RTL                      | Section 7; all UI IDs inherit bilingual acceptance                   | Bilingual UX, typography, glossary | Localization package, report font embedding  | MVP               | SPECIFIED, reviewer BLOCKED                                                            |
| 4. Mobile IA                  | Home, Equipment, Tools, Projects, Profile                                     | JOB, EQP, SIZ, FLT, IDN                                              | Five-tab IA, screen map            | Mobile app routes                            | MVP+              | PARTIAL (five-tab shell; only jobs active)                                             |
| 5. Catalogue                  | Import, provenance, search, filters, details                                  | EQP-001..014                                                         | Equipment screens                  | Equipment module, import pipeline            | Phase 1/3         | PLANNED; release integrity verified; import BLOCKED                                    |
| 6. Identification             | QR/barcode, OCR, confidence, manual fallback                                  | EQP-012..013                                                         | Scan/candidate UI                  | Resolver, file/image handling                | Phase 3           | PLANNED; OCR limits                                                                    |
| 7. Tools                      | FOV, lens, placement, storage, bandwidth, PoE, materials, mounting            | SIZ-001..013, COV-001..012                                           | Tools + calculators                | Domain calculators, snapshots                | MVP               | SPECIFIED/PLANNED                                                                      |
| 8. Compatibility/config       | Four compatibility states, config templates, no credentials                   | EQP-006..008, FLT-001..008                                           | Compatibility screen               | Rules/evidence service                       | Phase 3           | PLANNED                                                                                |
| 9. Diagnostics/Site Agent     | Authorized diagnostics, optional LAN agent, read-only default                 | Section 11 out-of-scope; Section 16 architecture future              | Tools later                        | Deferred Site Agent boundary                 | Phase 3/later     | DEFERRED                                                                               |
| 10. AI troubleshooting        | Bilingual, cited, grounded, no hallucinated commands                          | No current requirements; AI section in architecture                  | No AI screen                       | Deferred AI boundary                         | Later             | DEFERRED                                                                               |
| 11. Projects/reports          | Customers, sites, plans, assets, tests, PDF, offline, maintenance             | JOB, SRV, INS, COM, HND, MNT, OFF                                    | Job detail, reports                | Job aggregate, files, report worker          | MVP/v1.1          | PARTIAL (local lead slice; later stages/reports open)                                  |
| 12. Subscription/entitlements | Backend plans, states, seat/device policy, offline grace                      | IDN-005..006, TEA-007, OFF-009                                       | Access status                      | EntitlementService, signed cache             | Commercial seam   | PARTIAL/DEFERRED; no purchase                                                          |
| 13. Payments                  | Telebirr/CBE, manual review, states, audit                                    | No current payment requirements; future seam                         | No payment UI                      | Payment adapter boundary                     | Deferred          | DEFERRED                                                                               |
| 14. iOS policy gate           | Research Apple rules before purchase UI                                       | PLT-005..006, 011                                                    | PWA limitations                    | Platform capability policy                   | Before native iOS | BLOCKED/DEFERRED                                                                       |
| 15. Device identity           | Key pair, challenge/response, revocation, MFA                                 | IDN-003..012                                                         | Device management                  | Auth/device modules                          | MVP               | SPECIFIED; crypto spike OPEN                                                           |
| 16. Admin                     | Users, subscriptions, payments, devices, catalogue, releases, audit           | ADM-001..012                                                         | Admin IA                           | Admin modules                                | MVP/v1.1          | PLANNED; payments absent                                                               |
| 17. Architecture              | Modular monolith, adapters, typed API, one ORM                                | Architecture sections 3-8                                            | N/A                                | Containers/modules                           | MVP               | SPECIFIED                                                                              |
| 18. Database                  | Entities, UUIDs, UTC, money, constraints, retention                           | Section 8; architecture 6                                            | N/A                                | PostgreSQL/Prisma model                      | MVP               | SPECIFIED; [ERD](03-architecture/database-erd.md); schema + initial migration exist    |
| 19. API                       | Auth, devices, plans, payments, equipment, tools, admin, Site Agent           | Endpoint groups in architecture 7                                    | N/A                                | OpenAPI/contracts                            | MVP+              | SPECIFIED; [contract outline](03-architecture/api-contract.md) written, no OpenAPI     |
| 20. Security/privacy          | Auth, RBAC, TLS, secrets, uploads, audit, PDP review                          | Sections 8-9; SEC/NFR requirements                                   | Secure UX states                   | Security architecture 19                     | MVP               | SPECIFIED; legal BLOCKED                                                               |
| 21. Integrations              | Adapters, ONVIF/RTSP, Frigate/go2rtc, Home Assistant, NetBox, MikroTik, Omada | No current implementation requirements                               | Tools later                        | Deferred integration boundary                | Later             | DEFERRED                                                                               |
| 22. Offline/sync              | SQLite, outbox, conflicts, entitlement cache, tests                           | OFF-001..013                                                         | Offline UX                         | Sync architecture 9                          | MVP               | PARTIAL; [protocol](03-architecture/sync-protocol.md) written; local outbox, no sender |
| 23. Testing                   | Unit, integration, E2E, device, admin, security, release                      | Definition of done, section 10                                       | Screen acceptance                  | Test architecture 20                         | MVP               | PARTIAL; 22 mobile tests + browser checks; no device/API/E2E                           |
| 24. Roadmap                   | Phased delivery with exit gates                                               | Sections 4, 10                                                       | Screen phases                      | Deployment/CI                                | All               | SPECIFIED                                                                              |
| 25. Risks/decisions           | Risk register, owner approval checklist                                       | Section 13; decision log                                             | Open design decisions              | Architecture risks 23                        | All               | SPECIFIED                                                                              |
| 26. Agent protocol            | Traceability, docs, progress, approvals, reproducible work                    | Documentation set                                                    | N/A                                | Docs/repo governance                         | Phase 0           | IN PROGRESS                                                                            |
| 27. Skills/MCP                | Official skills, least privilege, source review                               | Not yet allocated                                                    | N/A                                | Deferred tooling policy                      | Phase 0+          | POLICY WRITTEN; no installation                                                        |
| 28. Research sources          | Official docs, dated evidence, no stale claims                                | Dated notes under `docs/research/`                                   | N/A                                | References 24                                | Phase 0           | WRITTEN; re-verify before use                                                          |

---

## 3. Thirteen-capability trace

| #   | Capability                         | Requirements               | Design                                   | Architecture                              | Phase         | Status                                                  |
| --- | ---------------------------------- | -------------------------- | ---------------------------------------- | ----------------------------------------- | ------------- | ------------------------------------------------------- |
| 1   | Connected job file and stage gates | JOB-001..014, TEA-001..008 | Job detail, stage rail, transition sheet | Job aggregate, stage events, audit        | MVP           | PARTIAL (local lead slice)                              |
| 2   | Structured site survey             | SRV-001..012               | Survey sections, camera card, plan       | Survey module/data                        | MVP           | SPECIFIED                                               |
| 3   | Purpose-based DORI/coverage        | COV-001..012, SIZ-001..004 | Coverage workspace, result/why sheet     | Coverage engine, standards config         | MVP           | SPECIFIED; standards licensing OPEN                     |
| 4   | Sizing suite                       | SIZ-001..013               | Calculator pattern                       | Domain calculators/snapshots              | MVP           | SPECIFIED                                               |
| 5   | Bilingual quote                    | QTE-001..015               | Quote editor, decision, PDF              | Quotes module, money rules, report worker | MVP           | SPECIFIED; tax OPEN                                     |
| 6   | Installation job pack              | INS-001..010               | Job pack, task board, deviation          | Install module                            | MVP-lite/v1.1 | SPECIFIED                                               |
| 7   | Commissioning evidence             | COM-001..011               | Test cards, fail/retest, sign-off        | Commissioning module                      | MVP-lite/v1.1 | SPECIFIED; template OPEN                                |
| 8   | Handover/asset QR                  | HND-001..011               | Handover checklist, assets, QR           | Assets/handover, QR tokens, reports       | MVP-lite/v1.1 | SPECIFIED                                               |
| 9   | Maintenance engine                 | MNT-001..008               | Maintenance dashboard/visit              | Maintenance module, scheduler             | v1.1          | PLANNED                                                 |
| 10  | Fault-finder trees                 | FLT-001..008               | Fault finder                             | Rules/content later                       | Phase 3       | PLANNED                                                 |
| 11  | Honest equipment intelligence      | EQP-001..014               | Search/detail/candidate/compatibility    | Equipment module/import/search            | Phase 1/3     | PLANNED; v2.38.0 spike passed integrity; import BLOCKED |
| 12  | Offline/bilingual UX               | OFF-001..013, Section 7    | Offline patterns, bilingual UX           | SQLite/outbox/sync, localization          | MVP           | PARTIAL (local store; no sync or reviewer)              |
| 13  | Team review                        | TEA-001..008, ADM-001..012 | Review queue, role screens               | Membership/RBAC, audit                    | v1.1          | PLANNED                                                 |

**Piece 0 evidence (2026-12-09):** the mobile Today reference screen implements the token-only bilingual composition for
English/Amharic, light/dark, 100%/200%, and sample/empty states. Six screenshots in
[`docs/evidence/piece-0/`](evidence/piece-0/) show no horizontal overflow at 360/720 px and zero console errors. This
does not satisfy any job-flow capability: navigation, persistence, auth, API, QR scan, installation guidance, and
lifecycle states are not implemented. Amharic technical review and real-device validation are still missing.

**Job-shell evidence (2026-12-10):** the mobile shell is a local-only slice, verified on the web export only. Nine
screenshots and the run description are in [`docs/evidence/job-shell/`](evidence/job-shell/): 15 layout checkpoints at
390 px report no horizontal overflow, with zero browser console errors, in English and draft Amharic at 100%/200%. The
Android JavaScript bundle builds, but no device or emulator has executed the native SQLite path. Every requirement below
remains `PARTIAL`; none is `IMPLEMENTED` or `VERIFIED`.

| Requirement | What the slice actually does                                                                                                        | Why it stays PARTIAL                                                                                             |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| JOB-001     | Creates a local job with a UUID and a counter-based `CCT-####` reference; unique per local store.                                   | No server-side uniqueness, immutable-ID enforcement, or sync. Web store is memory-only.                          |
| JOB-002     | Stores customer, site, job type, assignee, and current stage.                                                                       | No organization/tenant record; single implicit local scope.                                                      |
| JOB-003     | Reuses an existing customer by name/phone and site by customer/name inside one local store.                                         | No identity resolution rules, merge, or cross-device uniqueness.                                                 |
| JOB-004     | Job detail and Today show an eight-segment stage rail with completed/current/upcoming segments and gate checklists.                 | Blocked state is text-only; no configurable stage model or server state.                                         |
| JOB-005     | Lead → Survey is the only transition. It re-checks customer, site, consent, and assignee in a guarded write.                        | No role enforcement, configurable gates, evidence bundle, or exception path; later gates are hard-locked.        |
| JOB-008     | Lead creation and the one transition append stage-event and audit rows with actor string and UTC timestamp.                         | Actor is typed, not authenticated; rows are local and can be lost with the web memory store; no tamper evidence. |
| JOB-009     | Today shows a next-action card with missing-gate text; job detail shows the locked next stage and missing evidence.                 | Only the lead/survey slice exists; later-stage blockers are generic.                                             |
| JOB-011     | Job list searches reference, customer, and site locally.                                                                            | Stage, assignee, and date filters are absent.                                                                    |
| JOB-014     | Jobs are marked `local_only`; UI says `Local only · Sync not configured`.                                                           | Pending, synced, failed, and conflict states do not exist because no sender exists.                              |
| OFF-001     | Native store has SQLite DDL for customers, sites, jobs, stage events, audit, outbox, and a counter; web uses memory.                | Native path not run on a device; web preview is explicitly non-durable; no migration history.                    |
| OFF-002     | Lead input passes a Zod schema before writes; identifiers are generated with `expo-crypto`.                                         | Only the lead boundary is validated; no schema tests for every store boundary or DB constraint.                  |
| OFF-003     | Each local mutation writes a queued outbox row with ID, entity, base version, payload, dependency, attempt count, and error fields. | No sender, retry, dependency handling, or durable native verification; web outbox dies with memory.              |

The shell proves composition and local gate wiring, not offline sync or field readiness. Survey capture, later gates,
authentication, API, QR/camera, and device validation remain open.

---

## 4. Cross-cutting requirement coverage

| Concern               | Requirements                       | Design coverage                    | Architecture coverage                    | Verification status                                        |
| --------------------- | ---------------------------------- | ---------------------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| Authentication        | IDN-001..004, 007..010             | Onboarding, device/session screens | Auth/session/device design               | No tests                                                   |
| Authorization/tenancy | IDN-009..011, ADM-008              | Role-specific UI                   | Guards/policies/tenant scope             | No tests                                                   |
| Amharic/English       | Section 7; all acceptance criteria | Bilingual UX, glossary, PDF checks | Localization package, font embedding     | Piece 0 and job-shell web smoke only; no reviewer          |
| Offline               | OFF-001..013                       | Status model, conflict resolver    | Outbox/pull/push/conflict                | Local outbox rows only; no sender/tests; native unverified |
| Files/privacy         | HND-003, 006, 010; NFR/security    | Attachment/QR/report UI            | Private storage, signed access, scanning | No tests/legal review                                      |
| Audit                 | JOB-005, 008; ADM-007..008         | Timeline/audit UI                  | Audit events transaction                 | Local create/transition rows; no authenticated actor/tests |
| Accessibility         | NFR accessibility                  | A11y patterns, targets, focus      | Semantic admin/mobile components         | Piece 0 and shell web checks; no formal audit              |
| Performance           | NFR-001..006                       | Loading/performance states         | Budgets/indexes/queues                   | No benchmarks                                              |
| Reporting             | QTE-012..013, HND-005..006         | PDF previews/report set            | Report worker/PDF spike                  | x86_64 spike passed; ARM64/reviewer open                   |
| Equipment data        | EQP-001..014                       | Search/detail/provenance           | Import pipeline, schema validation       | v2.38.0 integrity spike passed; import BLOCKED             |
| Security              | NFR/security section               | Permission/error states            | Threat controls                          | No review/tests                                            |
| Legal/privacy         | SRV-011, QTE-009, NFR privacy      | Consent/retention copy             | Data map/residency gate                  | BLOCKED                                                    |
| Device identity       | IDN-007..008                       | Device settings                    | Crypto spike/challenge                   | OPEN                                                       |
| Distribution          | PLT-001..011                       | Version/about/PWA limits           | Release pipeline                         | BLOCKED                                                    |
| Payments              | No current requirements            | No UI                              | Entitlement seam only                    | DEFERRED                                                   |
| Native iOS            | PLT-005..006                       | PWA limitations                    | Companion app                            | DEFERRED                                                   |
| AI/Site Agent         | No current requirements            | No UI                              | Deferred boundaries                      | DEFERRED                                                   |

---

## 5. Release-gate trace

| Gate                     | Requirements                           | Evidence required                                                                | Status                                                                                                  |
| ------------------------ | -------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Job file complete        | JOB, SRV, COV, SIZ, QTE, INS, COM, HND | Physical-device hero flow, sync conflict test, audit                             | PARTIAL slice only: local lead + Lead→Survey; survey→handover, sync, device, audit open                 |
| Offline-safe             | OFF-001..013                           | Airplane mode, termination, duplicate, 409, cursor expiry                        | Not started                                                                                             |
| Bilingual                | Section 7                              | Fluent review, device/PDF screenshots, glossary                                  | BLOCKED                                                                                                 |
| Secure tenancy           | IDN-009..011, ADM-008                  | Authorization matrix, cross-tenant tests                                         | Not started                                                                                             |
| Quote correctness        | QTE-001..015                           | Exact ETB total tests, version immutability, PDF privacy                         | Not started                                                                                             |
| Handover evidence        | COM, HND                               | Test/evidence/exception scenarios, asset idempotency                             | Not started                                                                                             |
| Android release          | PLT-001..003, 010..011                 | Signed APK install/update, checksum, rollback                                    | BLOCKED                                                                                                 |
| iPhone companion         | PLT-005, 007                           | Real iPhone install/auth/offline/limitation messaging                            | NOT STARTED                                                                                             |
| Equipment catalogue      | EQP-001..014                           | Import dry-run, quarantine, rollback, published counts, legal/trademark sign-off | BLOCKED; v2.38.0 spike and [import contract](04-engineering/equipment-import-contract-v2.38.0.md) exist |
| Pilot privacy/legal      | SRV-011, OD-009                        | Reviewed notice/consent/retention/data map                                       | BLOCKED                                                                                                 |
| Backup/recovery          | NFR, architecture 18.6                 | Restore drill, RPO/RTO approval                                                  | Not started                                                                                             |
| No fake commercial state | D-011, QTE-015, ADM-010                | UI/API scan for price/checkout/payment claims                                    | Not started                                                                                             |

---

## 6. Known traceability gaps

1. Test case IDs and end-to-end automated evidence are still missing; 22 mobile tests (domain, service, i18n, format)
   and Piece 0/job-shell browser checks exist, but no device or API test runs.
2. The ERD, API, and sync documents are written but not fully schema-validated or tested. The Prisma schema generates a
   client and migration `20261208184848_init` has been applied, but the API and sync engine do not exist.
3. ADRs are written but mostly Proposed; accepted owner directions still lack formal signatures.
4. Research notes are committed but time-sensitive; claims must be re-verified at implementation.
5. Amharic review is blocked; draft glossary is not approved.
6. Equipment release integrity and data quality were measured at the pinned v2.38.0
   ([evidence](testing/phase-0-equipment-data-spike.md)); the published schema rejects 26,234 of its own records because
   of three undeclared generated fields, 24 cameras lack sources, and two camera/recorder ID collisions exist. Import,
   legal/trademark review, and takedown policy remain open.
7. Payment and native iOS requirements are intentionally deferred and not fully specified.
8. Site Agent, AI, and integrations have architecture boundaries but no product requirements.
9. PWA capability boundary needs a real-device spike.
10. PDF/Ethiopic engine remains unselected; the x86_64 spike passed, but ARM64, real content, and Amharic review are
    pending ([evidence](testing/phase-0-pdf-ethiopic-spike.md)).
11. Admin support-access scope and privacy controls are open; the admin app has configuration only and no UI.
12. Production RPO/RTO/availability and support SLA are open.
13. The Expo SDK 50 tree carries 84 known dependency advisories (4 critical); the audit is advisory until an Expo
    upgrade, and no SBOM or verified licence scan exists.
14. No signed Android APK or real-device install exists; three EAS attempts failed before producing an artifact
    (dependency install, `expo-asset`, `@react-native/assets-registry`) and the retry is pending.

These gaps must be closed or explicitly accepted before the affected release gate.

---

## 7. Change control

When a requirement changes:

1. Update [app requirements](01-product/app-requirements.md) with the reason and status.
2. Update the affected design and architecture sections.
3. Update this matrix.
4. Add/update an ADR for architectural decisions.
5. Add test cases when the test suite exists.
6. Record the change in [progress](progress.md).
7. Obtain owner approval for product, legal, financial, or platform changes.

A requirement is not satisfied by a mock, a screen, or a written claim. It needs verified behavior and evidence.
