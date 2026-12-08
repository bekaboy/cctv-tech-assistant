# Progress Ledger

**Project:** CCTV Technician Assistant  
**Phase:** 0 - discovery, requirements, design, architecture, build preparation  
**Last updated:** 2026-12-08  
**Overall state:** Documentation blueprint plus Phase 0 PDF/Ethiopic and equipment-data spike artifacts; no application code exists.

---

## 1. Status at a glance

| Area | State | Evidence |
|---|---|---|
| Master prompt and PDF read | Complete | Both source files inspected in repository |
| Environment audit | Initial complete | Node.js `v26.7.0`, pnpm `12.21.0`; no git repo or app scaffold |
| Product blueprint | Complete for review | 13 capabilities, job-file model, hero flow, phases |
| Core documentation | Written | README + product, design, architecture, build plan |
| Design contract | Written; accent selected | `DESIGN.md`, `ui-execution-spec.md`; accent B selected, token file and Direction approval pending |
| Governance docs | Written | Decisions, traceability, progress |
| Research notes | Written; re-verify before use | 10 dated notes under `docs/research/` |
| ADRs | Written; not ratified | 22 records; most Proposed, four Accepted as owner direction with signature pending, one Blocked |
| ERD/API/sync/security detail | Written; proposed | Dedicated documents exist; no schema, OpenAPI, or tests |
| Engineering/operations/checklists | Written; proposed | Build plan, conventions, runbook, phase gates |
| Application code | Not started | No `package.json`, apps, migrations, or tests; spike artifacts only |
| Phase 0 spikes | PDF/Ethiopic and equipment-data spikes executed on x86_64; others not started | [PDF evidence](testing/phase-0-pdf-ethiopic-spike.md); [equipment evidence](testing/phase-0-equipment-data-spike.md); on-device spikes still require hardware |
| Build/release evidence | None | No build, APK, PWA, or deployment |
| Pilot readiness | Not started | Blocked by legal, devices, accounts, reviewers, hosting confirmation |

---

## 2. Completed in this phase

### 2.1 Discovery

- Read the complete 17-page master specification.
- Read the master AI coding-agent prompt.
- Inspected the repository: only the master prompt and PDF were present.
- Checked local tool availability: Node.js and pnpm are installed.
- Confirmed no git repository, monorepo, app code, docs, migrations, or tests existed before this documentation work.
- Consolidated the owner direction: technician-first job file, Android native first, iPhone PWA companion, native iOS deferred, payments deferred, organization seats, same ETB price everywhere, Oracle Free Tier pilot, manual CBE/Telebirr first when payments resume, Chapa later.

### 2.2 Product definition

- Defined the connected job file from Lead through Maintain.
- Defined stage gates and exception handling.
- Defined the beachhead hypothesis and primary/secondary users.
- Defined 13 differentiated capabilities and MVP/v1.1/later boundaries.
- Defined the MVP hero flow: survey -> coverage design -> sizing -> bilingual quote, with lightweight commissioning and handover.
- Excluded live VMS, full accounting, marketplace, AI chatbot, native iOS MVP, and payments.

### 2.3 Documentation created

| File | Purpose |
|---|---|
| `README.md` | Product orientation, status, decisions, stack, roadmap, quality gates |
| `DESIGN.md` | Binding Direction, token contract, accent candidates, banned patterns, UI build gate |
| `docs/README.md` | Documentation map and rules |
| `docs/01-product/app-requirements.md` | Users, job-file model, numbered requirements, acceptance criteria, risks |
| `docs/02-design/app-design.md` | IA, navigation, screen map, bilingual/offline UX, admin/report design |
| `docs/02-design/ui-execution-spec.md` | Screen-by-screen execution, components, states, accessibility, QA gate |
| `docs/03-architecture/app-architecture.md` | Context, modules, data model, API, sync, security, deployment, testing |
| `docs/03-architecture/database-erd.md` | Proposed tables, relationships, constraints, indexes, retention |
| `docs/03-architecture/api-contract.md` | Proposed resource map, errors, authz, idempotency, rate limits |
| `docs/03-architecture/sync-protocol.md` | Outbox, push/pull, conflicts, attachments, test vectors |
| `docs/04-engineering/build-plan.md` | Phased build sequence and repository integration |
| `docs/04-engineering/equipment-import-contract-v2.38.0.md` | Proposed release-specific import, quarantine, publication, and credential-scan contract |
| `spikes/phase-0/equipment-data/fixtures.json` | Synthetic 20-case contract fixture set (not executed by an importer) |
| `docs/04-engineering/repository-conventions.md` | Branching, code style, package boundaries, release rules |
| `docs/05-operations/runbook.md` | Pilot deployment, backup, incidents, routine operations |
| `docs/06-checklists/phase-gates.md` | Phase, feature, bilingual, security, release gates |
| `docs/security/threat-model.md` | Assets, actors, STRIDE, abuse cases, control-to-test map |
| `docs/security/privacy-model.md` | Data map, consent, retention, processors, legal questions |
| `docs/testing/test-strategy.md` | Test layers, IDs, domain/security/sync/device matrix, release evidence |
| `docs/testing/phase-0-pdf-ethiopic-spike.md` | Executed PDF/Ethiopic spike: environment, commands, results, limitations |
| `docs/testing/phase-0-equipment-data-spike.md` | Executed equipment-data spike: checksums, schema gap, duplicates, provenance, strict free-text profile, limitations |
| `docs/assumptions-and-open-decisions.md` | Decisions, assumptions, blockers, conflicts, approval log |
| `docs/requirements-traceability.md` | Spec-to-requirement-to-design-to-architecture mapping |
| `docs/research/README.md` | Source register, research protocol, evidence gaps |
| `docs/adr/README.md` | ADR lifecycle, template, and index of 22 records |
| `docs/skills/README.md` | Skill/MCP policy and resource plan |
| `docs/progress.md` | This ledger |

### 2.4 ADR set

| ADR | Topic | Status |
|---|---|---|
| 0001 | Monorepo and package boundaries | Proposed |
| 0002 | Android-first with PWA companion | Accepted owner direction; signature pending |
| 0003 | NestJS modular monolith | Proposed |
| 0004 | PostgreSQL + Prisma migrations | Proposed |
| 0005 | Job-file aggregate and stage machine | Proposed |
| 0006 | Offline SQLite/outbox/conflicts | Proposed |
| 0007 | Auth, sessions, device identity | Proposed |
| 0008 | Entitlements now, payments deferred | Accepted owner direction; signature pending |
| 0009 | Oracle Always Free pilot | Accepted owner direction; signature pending |
| 0010 | Equipment import and provenance | Proposed; v2.38.0 release integrity passed; contract/fixtures defined; import blocked |
| 0011 | PDF generation and Ethiopic fonts | Proposed; x86_64 spike passed; ARM64/Amharic review pending |
| 0012 | Local data protection and app lock | Proposed; security spike required |
| 0013 | No camera/NVR credentials in MVP | Proposed |
| 0014 | PWA companion scope | Accepted owner direction; implementation choice proposed |
| 0015 | Data residency and privacy review | Blocked |
| 0016 | Android direct distribution | Accepted owner direction; operations proposed |
| 0017 | API contract source of truth | Proposed; spike required |
| 0018 | Admin support access | Proposed; privacy review required |
| 0019 | Token-only design system | Proposed; accent B selected; Direction signature pending |
| 0020 | ONVIF/diagnostics boundary | Proposed |
| 0021 | Access-control deferral | Proposed |
| 0022 | Open-source adoption policy | Proposed |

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

**Caveat:** all external claims, counts, versions, quotas, and provider capabilities must be re-verified before implementation, import, or release. The notes record the access date and uncertainty; they are not release evidence.

---

## 3. Verification performed

| Check | Command/evidence | Result |
|---|---|---|
| Repository inspection | `ls`, `find` | Only master prompt and PDF present before docs |
| Node.js version | `node --version` | `v26.7.0` |
| pnpm version | `pnpm --version` | `12.21.0` |
| Python version | `python3 --version` | `3.14.8` (not a project dependency) |
| GitHub metadata | GitHub REST API and raw licence/schema files | Repository and licence facts recorded; counts/time-sensitive |
| Build | Not run | No project |
| Unit/integration tests | Not run | No tests |
| Lint/type-check | Not run | No code/config |
| Android build/install | Not run | No toolchain/project |
| iOS/PWA test | Not run | No artifact/devices |
| Database migration | Not run | No schema |
| Security scan | Not run | No code |
| Documentation link check | Python relative-link scan | 156 relative-link occurrences (132 file-target pairs) resolve after the contract/fixtures edits |
| PDF/Ethiopic spike | Chromium 155 + Playwright 1.64 + Noto Sans Ethiopic; `pdfinfo`, `pdffonts`, `pdftotext`, `pdftoppm`, qpdf | 32-camera sample: 5 pages, tagged, outline, embedded fonts, selectable Amharic, median 248 ms; 200% stack layout overflow-free; ARM64/reviewer pending |
| Equipment data spike | GitHub release/raw downloads; SHA-256; JSON Schema Draft 2020-12 (`jsonschema 4.26.0`); Python strict parsers | All release/member digests match; 30,218 cameras, 4,544 recorders; published camera schema rejects 26,234 of its own records (three undeclared generated fields), extended schema passes all; 24 cameras without sources; 2 camera/recorder ID collisions; import not approved |
| Equipment contract fixtures | `jsonschema 4.26.0` against pinned camera/NVR schemas | 20 synthetic cases; 19 schema-pass cases pass extended/published schemas; 1 intentionally invalid case fails as expected; no importer exists |
| Equipment credential scan | Targeted Python scan of `configs`/narrative strings | Credential-related text found in `configs`, `features`, `release_notes`, `community_notes`; values not reproduced; public-field allow-list added to contract |

No build, test, release, or security success is claimed.

---

## 4. Known limitations of the current documentation

1. Requirements are a baseline for review, not a frozen contract.
2. ADRs are written but mostly Proposed; only owner direction is recorded, not formal signatures.
3. The ERD is proposed and not a full column-level dictionary; no migration exists.
4. The API contract is an outline; no OpenAPI document or generated client exists.
5. The sync protocol is specified but has no executable contract or test suite.
6. The threat model and privacy model are proposed and have not been reviewed by security counsel.
7. Research claims are dated but must be re-verified before import or release.
8. Amharic glossary and production copy are draft and unreviewed.
9. PWA scope and the PDF/Ethiopic engine need follow-up spikes; the equipment import profile still needs a dry-run importer and legal review.
10. Payment and native iOS requirements are intentionally deferred, not complete.
11. No UI prototypes, screenshots, design scan, or usability evidence exist.
12. No pilot customer, legal, provider, or store account is confirmed.
13. No dependency, SBOM, CI pipeline, or licence scan exists yet.

---

## 5. Blockers and decisions required

### Blocking implementation or pilot

| Blocker | Needed from owner/external | Affects |
|---|---|---|
| Direction approval and token-file evidence | Owner approves Direction; scaffold creates token file and contrast script | UI code, design scan |
| Amharic technical reviewer | Recruit/schedule | Production localization and PDFs |
| Legal/privacy review | Ethiopian counsel | Consent, retention, cross-border hosting, terms |
| Real Android/iPhone devices | Budget/procure | Camera, offline, fonts, PWA, install/update |
| Android signing/EAS toolchain | Set up/approve | Signed APK and releases |
| Equipment source licence/version/trademark | Legal/data review (`OD-011`, `B-009`); release integrity passed, import not approved | Catalogue import |
| Email/SMS provider | Select/approve | Verification, reset, reminders |
| Pilot customers/consent | Recruit | Field validation |
| Oracle tenancy/quota confirmation | Provision/confirm | Pilot hosting |
| PDF/Ethiopic spike | Engineering: x86_64 pass; ARM64, real template, and Amharic review pending | Handover reports |
| Device crypto/secure storage spike | Engineering | Device registration |
| Production hosting/SLA/RPO/RTO | Owner/ops | Paid launch |

### Deferred, not blockers for current phase

- Payment provider/merchant onboarding.
- Native iOS/Apple account/TestFlight.
- Google Play listing.
- AI provider/corpus.
- Site Agent hardware.
- ONVIF/access-control hardware integration.

---

## 6. Next bounded task

**Recommended next task:** complete the remaining feasible Phase 0 preparation; defer hardware-dependent spikes until devices exist and scaffold only after Direction approval and the token-file contrast gate.

1. Complete the PDF/Ethiopic spike follow-up: ARM64 timing/memory, photos/signatures, upstream OFL font, metadata policy, and Amharic review.
2. After the scaffold exists, execute the [v2.38.0 import contract](04-engineering/equipment-import-contract-v2.38.0.md) fixtures in the importer test suite and run the dry-run importer with quarantine, credential-scan, publish, and rollback evidence. Do not publish a catalogue until OD-011/B-009 close.
3. Run the SQLite/outbox, device-key, PWA, and Amharic rendering spikes; on-device portions still need real Android and iPhone hardware.
4. Owner approves the Direction and reviews the requirements, design contracts, architecture detail set, and build plan.
5. Scaffold the monorepo and CI; create the token file and pass contrast; pin versions and add licence/secret scans.
6. Build the Today reference screen and pass contrast, design scan, screenshots, and 100%/200% Amharic checks.
7. After OD-011/B-009 close, run the dry-run importer and publish the first catalogue version; then complete the PDF worker pipeline.
8. Start the hero flow: auth/organization, job file, survey, coverage, sizing, quote, lightweight commissioning/handover.

**Do not scaffold feature UI until** the Direction is approved and the token file passes contrast. **Do not collect real data until** the privacy package is reviewed.

---

## 7. Work log

| Date | Work | Files/commands | Result |
|---|---|---|---|
| 2026-12-07 | Read master prompt and full specification | `CCTV_Technician_Assistant_Master_AI_Coding_Agent_Prompt.md`, PDF text extraction | Source baseline established |
| 2026-12-07 | Audited repository and local toolchain | `ls`, `find`, `node --version`, `pnpm --version` | Empty project; Node/pnpm available |
| 2026-12-07 | Consolidated initial research and product blueprint | Conversation/analysis | 13 capabilities, phases, risks, decisions |
| 2026-12-07 | Created core documentation | README + docs files listed above | Blueprint for review |
| 2026-12-07 | Created decision/traceability/progress ledgers | `docs/assumptions-and-open-decisions.md`, `docs/requirements-traceability.md`, `docs/progress.md` | Governance baseline |
| 2026-12-07 | Added research/ADR/skills governance | `docs/research/README.md`, `docs/adr/README.md`, `docs/skills/README.md` | Source protocol, ADR backlog, agent policy |
| 2026-12-07 | Link-checked project docs | Python relative-link scan | Earlier links resolved |
| 2026-12-07 | Wrote dated research notes | 10 files under `docs/research/` | Repository, equipment, PDF, platform, hosting, privacy, payments, coverage, integration, agent evidence recorded |
| 2026-12-07 | Wrote design Direction and execution contract | `DESIGN.md`, `docs/02-design/ui-execution-spec.md` | Token-only system; accent later selected (D-016) |
| 2026-12-07 | Wrote ADR set | `docs/adr/0001`-`0022` | Decisions recorded; approvals pending |
| 2026-12-07 | Wrote architecture/security/test/ops detail set | ERD, API, sync, threat, privacy, test, build plan, conventions, runbook, phase gates | Proposed detail set complete |
| 2026-12-07 | Reconciled design blueprint and indexes | Removed banned patterns; updated README, docs index, ADR index, progress, decision log | Documentation consistent; 108 relative links resolve |
| 2026-12-07 | Selected accent B and verified token contrast | Python WCAG check; `DESIGN.md` §1.2; D-016 | All token pairs pass the gate; accent recorded |
| 2026-12-07 | Ran PDF/Ethiopic spike | `spikes/phase-0/pdf-ethiopic/`; Chromium, Playwright, Poppler, qpdf | 32-camera sample passes shaping, embedding, selectable text, tagged/outline; median 248 ms; ARM64/reviewer pending |
| 2026-12-08 | Downloaded and checksum-verified pinned equipment release | GitHub release/raw assets; SHA-256 | 30,218 cameras/4,544 recorders; all asset and member digests match |
| 2026-12-08 | Ran equipment schema and quality analysis | `spikes/phase-0/equipment-data/analyze.py`; jsonschema 4.26.0 | Published schema gap, duplicates/collisions, provenance gaps, strict free-text profile; import not approved |
| 2026-12-08 | Wrote equipment spike evidence and reconciled governance docs | Equipment spike doc, ADR-0010/index, progress, decisions, traceability, docs index, gates, test strategy, README | Import stays Proposed/blocked; legal review remains open |
| 2026-12-08 | Ran targeted credential scan on upstream narrative fields | Python scan of camera/NVR strings | Credential-related text found in `configs`/narrative fields; no values reproduced; publication allow-list required |
| 2026-12-08 | Defined v2.38.0 import contract and synthetic fixtures | `docs/04-engineering/equipment-import-contract-v2.38.0.md`, `spikes/phase-0/equipment-data/fixtures.json` | 20 cases; positive cases validate against pinned schemas; contract remains Proposed, no importer |
| 2026-12-08 | Re-ran Markdown relative-link and consistency scans | Python link scan; targeted `grep` checks | 156 occurrences / 132 file-target pairs resolve; no approved-import claim found |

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
