# Test Strategy

**Status:** Proposed; no test suite exists.  
**Date:** 2026-12-07  
**Related:** architecture §20, requirements definition of done, API/sync contracts, threat model.

---

## 1. Objectives

1. Prove the hero flow works offline on a real Android device.
2. Prove money, gates, evidence, and approvals cannot be silently corrupted.
3. Prove tenant isolation and authorization on every resource.
4. Prove Amharic/English rendering in UI and PDFs.
5. Prove sync replay/conflict/termination behavior.
6. Prove the PWA companion's limits are honest.
7. Produce evidence, not vanity coverage.

---

## 2. Test layers

| Layer            | Scope                                                                    | Tooling                                   | Runs             |
| ---------------- | ------------------------------------------------------------------------ | ----------------------------------------- | ---------------- |
| Static           | Type-check, lint, format, dependency/licence/secret scan                 | TypeScript, ESLint, Prettier, scanners    | Every PR         |
| Unit             | Domain rules, money, coverage, sizing, stage gates, conflicts, i18n keys | Vitest                                    | Every PR         |
| Contract         | Zod/OpenAPI drift, generated client, error shapes                        | CI schema checks                          | Every PR         |
| Integration      | API + PostgreSQL, authz, transactions, files, queue, migrations          | Vitest/Nest testing + disposable Postgres | Every PR         |
| Mobile component | Forms, local repos, offline states, rendering                            | React Native Testing Library              | Every PR         |
| Mobile E2E       | Hero flow, offline, camera/QR, deep links, update                        | Maestro + physical Android                | Nightly/release  |
| Web E2E          | Admin RBAC, catalogue QA, audit, responsive/a11y                         | Playwright                                | Every PR/nightly |
| PWA              | Install, auth, offline cache, update, capability messaging               | Playwright + real iPhone                  | Release          |
| Security         | Tenant isolation, authz matrix, replay, upload abuse, rate limits        | Automated + manual                        | Every PR/release |
| Performance      | API latency, PDF time, sync throughput, cold start                       | Instrumented benchmarks                   | Nightly/release  |
| Recovery         | Backup restore, rollback, migration                                      | Scheduled drills                          | Release          |

---

## 3. Test IDs

Use stable IDs for traceability:

```
T-<AREA>-<NNN>
AREAS: AUTH, ORG, JOB, SRV, COV, SIZ, QTE, INS, COM, HND, MNT, EQP, OFF, ADM, SEC, PDF, PLT
```

Examples:

- `T-JOB-001` legal stage transition.
- `T-JOB-002` illegal transition rejected.
- `T-QTE-004` issued quote immutable.
- `T-OFF-007` duplicate push returns original result.
- `T-SEC-003` cross-tenant job read returns 404.
- `T-PDF-002` Amharic shaping in a table.

A requirement without at least one test ID is not release-ready.

---

## 4. Domain test matrix

### 4.1 Money

- Integer minor units; ETB two decimals for display.
- Rounding rule documented/tested at boundaries.
- Subtotal/tax/total recomputed server-side; client tamper rejected.
- Zero/negative quantity/price rejected where invalid.
- Issued version immutable; new version for changes.
- Tax `not_configured` does not silently add tax.

### 4.2 Coverage/FOV

- HFOV/VFOV/coverage width/px/m known-value cases.
- Missing sensor/lens/target → `insufficient_data`.
- Purpose Detect/Observe/Recognize/Identify thresholds.
- DORI vs IEC labels/versions do not blend.
- Marginal boundary.
- Zero/negative/NaN/infinity rejected.
- Saved snapshot retains formula/standard version.
- Amharic result labels/units.

### 4.3 Sizing

- Storage formula with overhead; retention doubling.
- Bandwidth aggregate/headroom.
- PoE per-device/switch budget/shortfall.
- UPS Wh/Ah with efficiency/DoD.
- Cable/material runs/slack/connectors.
- Immutable snapshots; edit creates revision.
- Server recompute rejects tampered result.

### 4.4 Stage gates

- Every legal transition.
- Every illegal transition.
- Missing required evidence blocks.
- Authorized exception with reason/scope/approver.
- Reopen creates event, preserves history.
- Offline transition provisional → conflict/ack.

### 4.5 Commissioning

- Required test pass/fail/NA/exception.
- Retest appends; prior result retained.
- Sign-off requires role/gate.
- Handover blocked until pass/exception.
- Evidence hash/dedupe.

### 4.6 Equipment

- Required fields/quarantine.
- Free-text numeric parse/ambiguous.
- Duplicate/conflict sources.
- Stale/`last_verified` display.
- Alias/search ranking.
- No compatibility overclaim.
- Import idempotency/publish/rollback.
- Release-specific schema contract (the published v2.38.0 schema rejects its own release records because of three
  generated fields).
- Namespaced camera/recorder IDs; source-empty quarantine; duplicate/conflict queue.
- Calculation allow-list: only strict explicit FOV/temperature/dimension/lens/IP values; raw ambiguity stays
  display-only.
- NVR `added` provenance is absent from the release; do not claim it.

Phase 0 evidence: [equipment data spike](phase-0-equipment-data-spike.md) and
[v2.38.0 import contract](../04-engineering/equipment-import-contract-v2.38.0.md) with synthetic fixtures. The spike
verifies release digests/counts, measures the schema and data-quality defects, and records the strict subset. The
contract defines the future importer acceptance tests. Neither approves an import or replaces the importer
publish/rollback tests above.

---

## 5. Security tests

| ID        | Test                                                   |
| --------- | ------------------------------------------------------ |
| T-SEC-001 | Unauthenticated request → 401                          |
| T-SEC-002 | Wrong role → 403                                       |
| T-SEC-003 | Cross-tenant job/site/customer/file/asset/report → 404 |
| T-SEC-004 | Foreign organization ID in body ignored/rejected       |
| T-SEC-005 | Refresh reuse revokes family                           |
| T-SEC-006 | Revoked device cannot sync                             |
| T-SEC-007 | File oversize/wrong type/malicious name rejected       |
| T-SEC-008 | Unauthorized file download denied                      |
| T-SEC-009 | SSRF private/link-local URL rejected                   |
| T-SEC-010 | Idempotency key reuse with different payload → 409     |
| T-SEC-011 | Replayed sync op no duplicate effect                   |
| T-SEC-012 | Rate limit returns 429/Retry-After                     |
| T-SEC-013 | Admin CSRF/Origin rejected                             |
| T-SEC-014 | CSP/headers present                                    |
| T-SEC-015 | Support grant expired/revoked denied                   |
| T-SEC-016 | Audit event written for privileged actions             |
| T-SEC-017 | PDF injection escaped; cost/credentials absent         |
| T-SEC-018 | Equipment import malicious strings escaped             |

---

## 6. Sync tests

See [sync protocol §12](../03-architecture/sync-protocol.md) for vectors. Required automation:

- Happy path create/update/pull.
- Duplicate/replay.
- 409 conflict both versions.
- Dependency blocked.
- 401 refresh then retry.
- 422 validation fail no retry.
- 429/5xx backoff.
- Cursor expiry/full resync.
- App termination between upload/finalize.
- Clock skew.
- Storage full.
- Device revoked offline.
- Evidence dedupe.
- High-risk online review.

Run on a real device, not only an emulator.

---

## 7. Bilingual/PDF tests

- Every `am`/`en` key exists; no missing/fallback surprises.
- Long Amharic labels in buttons, tabs, tables, errors.
- Mixed Amharic/Latin + IP/model/units.
- 100%/200% text scale; no clipping.
- Ethiopic shaping in UI and PDF.
- Font embedded; clean-device render.
- Selectable text/copy/paste.
- PDF tables/page breaks/signatures.
- Customer PDF excludes internal cost/credentials.
- Amharic reviewer sign-off on rendered PDF, not just keys.
- No RTL setting for Amharic.

Phase 0 evidence: [PDF/Ethiopic spike](phase-0-pdf-ethiopic-spike.md). It covers shaping, embedding, selectable text,
tagged/outline output, and x86_64 timing. ARM64, photos/signatures, and reviewer sign-off remain open. This evidence
supports the engine decision; it does not replace the release checks above.

---

## 8. Accessibility tests

- WCAG 2.2 AA target for web/admin.
- Keyboard/focus/screen reader for admin.
- Real buttons/links; labels/errors associated.
- 48 dp mobile/44 px web targets.
- Contrast tokens verified.
- No color-only status.
- Charts/coverage have text/list equivalents.
- Reduced motion honored.
- 360/768/1024/1440 no horizontal overflow.

---

## 9. Device matrix

| Device                        | Purpose                    |
| ----------------------------- | -------------------------- |
| Low-end Android (2–3 GB RAM)  | Performance/storage/camera |
| Mid-range Android             | Primary field reference    |
| High-end Android              | Parity check               |
| Android tablet                | Layout/stage rail          |
| iPhone (current Safari)       | PWA install/offline/limits |
| Desktop Chrome/Firefox/Safari | Admin/PWA                  |
| Printer/PDF viewer            | Report output              |

Exact models are OPEN until devices are procured (B-003).

---

## 10. Test data

- Factories for orgs/users/jobs/surveys/designs/quotes/tests/assets.
- Synthetic customer names/photos; no real data.
- Amharic/English fixtures with long strings/mixed identifiers.
- 32-camera job for PDF/performance.
- Conflict fixtures for every entity policy.
- Equipment fixtures: complete, missing, ambiguous, conflicting, stale.
- Malformed/malicious import fixtures.
- Payment data absent.

---

## 11. CI gates

```
install -> lint -> typecheck -> unit -> contract
  -> integration (Postgres/Redis/MinIO)
  -> migration check -> secret/dependency/licence scan
  -> build API/admin/companion -> mobile typecheck/export
  -> design scan (UI changes) -> preview artifact
```

- No merge with failing checks.
- No success claim without a real run.
- Artifacts/hashes recorded for release.

---

## 12. Release evidence

| Gate             | Evidence                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| Hero flow        | Real Android video/screenshots, offline, sync                                                  |
| Money            | Automated totals/immutability tests                                                            |
| Coverage         | Known-value + boundary tests; standards review                                                 |
| Bilingual        | Reviewer sign-off; device/PDF screenshots                                                      |
| Equipment import | Release digests/counts, schema contract, quarantine/publish/rollback, legal/trademark sign-off |
| Security         | Authz matrix/cross-tenant tests; scan results                                                  |
| Sync             | Vector suite + device chaos test                                                               |
| PWA              | Real iPhone test + capability copy                                                             |
| Android release  | Signed APK install/update/checksum                                                             |
| Backup           | Restore drill record                                                                           |
| Design           | Scan/PROOF + screenshots at breakpoints                                                        |

---

## 13. Open items

- Exact device models.
- Maestro/Detox choice; current direction Maestro.
- PDF golden-file strategy.
- Performance thresholds on pilot hardware.
- Malware scanning tests.
- Pen test scope/timing.
- Amharic reviewer availability.

**Status:** Strategy only. No test has run.
