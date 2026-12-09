# Phase Gates and Release Checklists

**Status:** Proposed; use as gates, not as evidence.  
**Date:** 2026-12-08

---

## 1. Phase 0 exit: build-ready

- [ ] Product requirements reviewed; no unresolved P0 scope ambiguity.
- [ ] Core design/architecture docs reviewed.
- [ ] ADRs for stack, platform, job aggregate, sync, auth, payments deferral, Oracle, equipment, PDF, security, design
      recorded (accepted or explicitly proposed).
- [ ] ERD/API/sync/threat/privacy/test docs reviewed.
- [ ] Accent selected; token contrast passes; Direction approved.
- [x] PDF/Ethiopic spike executed on x86_64 with evidence; ARM64, real content, and Amharic review remain open.
- [x] Equipment data integrity/quality spike executed with evidence; import approval, legal/trademark review, and
      importer dry-run remain open.
- [x] v2.38.0 import contract and synthetic fixtures defined; fixture execution in an importer test suite remains open.
- [ ] Remaining Phase 0 spikes planned with owners/dates (SQLite/outbox, device key, PWA, Amharic rendering) and real
      hardware.
- [ ] Legal/privacy pilot scope understood; real data still blocked until review.
- [ ] No unresolved decision silently assumed.

**Exit evidence:** signed review notes or owner message; no code required.

---

## 2. Scaffold gate

- [ ] Git repo initialized; one package manager/lockfile.
- [ ] Monorepo packages/apps created.
- [ ] CI install/lint/typecheck/test/build green.
- [ ] Local Docker Postgres/Redis/MinIO works.
- [ ] `.env.example` only; no secrets.
- [ ] Design tokens/fonts licences recorded.
- [ ] Design scan/contrast/screenshot scripts added.
- [ ] README run instructions verified from a clean clone.

---

## 3. MVP feature gate

For each feature:

- [ ] Requirement IDs and acceptance criteria.
- [ ] Design states (loading/empty/error/offline/permission/pending/success).
- [ ] Amharic/English keys; long-string test.
- [ ] Unit/integration/E2E as appropriate.
- [ ] Authorization/tenant tests.
- [ ] Audit events.
- [ ] Security/privacy review.
- [ ] Docs/traceability/progress updated.
- [ ] Design scan/PROOF for UI.

---

## 4. Hero-flow gate

- [ ] Create customer/site/job offline.
- [ ] Survey with camera positions/photos/unknowns.
- [ ] Coverage design with purpose/threshold/why.
- [ ] Sizing snapshot with assumptions.
- [ ] Bilingual quote issue/decision.
- [ ] Lightweight commission with evidence.
- [ ] Handover/assets/QR/PDF.
- [ ] Sync/conflict tested on real Android.
- [ ] No fabricated specs/success/payment state.

---

## 5. Bilingual gate

- [ ] All keys present in `am`/`en`.
- [ ] Fluent technical reviewer approved production copy.
- [ ] Amharic LTR; line height/baseline correct.
- [ ] Mixed identifiers/units render.
- [ ] 100%/200% text scale.
- [ ] UI and PDF screenshots reviewed.
- [ ] No machine-translated safety/legal copy unreviewed.

---

## 6. Security gate

- [ ] Threat model reviewed.
- [ ] Authz matrix tests pass.
- [ ] Cross-tenant tests pass.
- [ ] Refresh rotation/reuse/revoke tested.
- [ ] Upload abuse tests pass.
- [ ] Sync replay/conflict tests pass.
- [ ] Rate limits verified.
- [ ] Secrets/dependency/licence scans pass.
- [ ] Admin MFA/step-up.
- [ ] Backup encryption/restore drill.
- [ ] No critical/high open defect.
- [ ] Pen test scheduled/completed before paid launch.

---

## 7. Privacy gate

- [ ] Data map.
- [ ] Notice/consent (am/en) counsel-reviewed.
- [ ] Retention/deletion schedule.
- [ ] Processor list/DPAs.
- [ ] Cross-border assessment.
- [ ] Access/support policy.
- [ ] Breach procedure.
- [ ] Data-subject request path.
- [ ] Pilot customer agreement/DPA.
- [ ] No real data before review.

---

## 8. Android release gate

- [ ] Signed APK; certificate fingerprint recorded.
- [ ] Version code/name/runtime version.
- [ ] SHA-256/checksum and signed update manifest.
- [ ] Install/update/rollback on real devices.
- [ ] Minimum-version enforcement.
- [ ] Camera/QR/offline/fonts/secure storage tested.
- [ ] Release notes and known limitations.
- [ ] Signing-key custody documented.

---

## 9. PWA release gate

- [ ] Real iPhone install/launch/sign-in.
- [ ] Offline cached job reload.
- [ ] Handover/asset/maintenance flows.
- [ ] Capability notices accurate.
- [ ] Service-worker update/rollback.
- [ ] Amharic rendering.
- [ ] No native-parity claim.

---

## 10. Production gate

- [ ] Paid/contracted host with SLA/capacity.
- [ ] Data-residency/legal review.
- [ ] Restore/DR drill.
- [ ] Pen test/security sign-off.
- [ ] Monitoring/on-call/incident process.
- [ ] Support/retention/deletion operations.
- [ ] Accessibility/Amharic review complete.
- [ ] Cost/capacity model.
- [ ] No payment work unless separately approved.

---

## 11. No-fake-state gate

- [ ] No invented price/plan/trial/payment status.
- [ ] No invented equipment spec/compatibility.
- [ ] No invented coverage threshold/source.
- [ ] No fake build/test/deploy/review claim.
- [ ] Feature status labels accurate.
- [ ] Mocked data labelled.
- [ ] Blockers recorded, not hidden.

**A checked box requires evidence; otherwise it stays unchecked.**
