# Assumptions and Open Decisions

**Status:** Living decision log for the blueprint phase  
**Version:** 0.2  
**Date:** 2026-12-08  
**Owner:** Product owner (name not yet recorded)

This document separates **approved decisions**, **working assumptions**, **open decisions**, and **blocked external
dependencies**. It exists so that engineering does not silently invent product, legal, financial, or platform answers.

Related records: [ADR index](adr/README.md) (22 decision records), [research register](research/README.md) (dated source
notes), [build plan](04-engineering/build-plan.md) (sequencing), and [progress ledger](progress.md) (delivery state). An
entry in any of those documents is not an approval unless this log or the ADR Approval section records it.

Status labels:

- **DECIDED** - owner-approved; change requires explicit approval and an ADR where architectural.
- **ASSUMED** - working assumption to validate; not a promise.
- **OPEN** - needs a decision before the affected work can be called complete.
- **BLOCKED** - needs an external account, legal review, provider, device, or person.
- **DEFERRED** - intentionally outside current scope.
- **CONFLICT** - the master specification and an owner decision differ; handled explicitly.

---

## 1. Approved decisions

Rows marked **DECIDED** are owner-approved. D-013 is a proposed security scope decision retained here because it
constrains the current architecture; it is not owner-approved.

| ID    | Decision                                                                                                                         | Rationale                                                                                                                               | Consequence                                                                                                                                                                   | Status            |
| ----- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| D-001 | The product is a technician workspace centered on a connected job file, not just a camera catalogue.                             | The value is continuity from survey to maintenance; static tools do not solve rework and documentation fragmentation.                   | Job, stage, evidence, and audit model are architectural foundations.                                                                                                          | DECIDED           |
| D-002 | The product focuses first on what technicians need in the field: survey, design, quote, install, commission, handover, maintain. | Owner direction.                                                                                                                        | MVP hero flow prioritizes these tasks; CRM/accounting/VMS scope is excluded.                                                                                                  | DECIDED           |
| D-003 | The 13-capability blueprint is the working product model.                                                                        | Maps field jobs to differentiated capabilities.                                                                                         | Features are phased; not all 13 ship in MVP.                                                                                                                                  | DECIDED           |
| D-004 | Android is the primary native field client.                                                                                      | Field-device focus and distribution practicality.                                                                                       | Expo Android app first; native iOS deferred.                                                                                                                                  | DECIDED           |
| D-005 | Android distribution uses a signed direct APK for approved distribution; Google Play is optional later.                          | Avoids assuming Play merchant/paid-app availability.                                                                                    | Signing, update manifest, checksums, and direct download operations are required.                                                                                             | DECIDED           |
| D-006 | iPhone support uses a PWA companion for the pilot.                                                                               | Practical path while native iOS distribution and payment policy are unresolved.                                                         | PWA has explicitly limited capabilities; no native parity claim.                                                                                                              | DECIDED           |
| D-007 | Native iOS is deferred.                                                                                                          | Requires Apple account, build host/EAS, store policy, and legal review.                                                                 | No TestFlight/App Store claim; future ADR required.                                                                                                                           | DECIDED           |
| D-008 | Subscriptions are organization-owned with seats.                                                                                 | Matches small teams and one payer.                                                                                                      | Multiple technician accounts under one organization; exact seat/device rules open.                                                                                            | DECIDED           |
| D-009 | The same ETB price applies across every channel.                                                                                 | Avoids channel-based pricing confusion.                                                                                                 | No hidden markup or currency conversion; prices themselves are not set.                                                                                                       | DECIDED           |
| D-010 | Manual CBE/Telebirr verification comes before gateway integration; Chapa is later.                                               | Reduces dependence on unconfirmed merchant onboarding.                                                                                  | Applies only when payments resume; manual review must use trusted records, not screenshots alone.                                                                             | DECIDED, DEFERRED |
| D-011 | **All payment and subscription-purchase work is deferred from the current product phase.**                                       | Owner direction.                                                                                                                        | No checkout, receipt upload, price, trial, billing UI, or payment tables now. Entitlement seam may exist for pilot access.                                                    | DECIDED           |
| D-012 | Oracle Cloud Always Free is the development/pilot hosting target.                                                                | Centralized low-cost pilot.                                                                                                             | No SLA/region in Ethiopia; production compliance gate required.                                                                                                               | DECIDED           |
| D-013 | Camera/NVR credentials are not stored in the MVP.                                                                                | Avoids creating a high-risk secret store before the product needs it.                                                                   | Proposed security scope decision, not an owner-approved product decision; credential handover is outside the app, and any future feature needs a vault-backed design and ADR. | PROPOSED          |
| D-014 | Amharic and English are required from the beginning.                                                                             | Core market requirement.                                                                                                                | Typed localization, Ethiopic font testing, bilingual PDFs/reports, human review.                                                                                              | DECIDED           |
| D-015 | AI, Site Agent, and advanced diagnostics are deferred.                                                                           | Need curated corpus, security review, hardware, and lab evidence.                                                                       | Architecture leaves explicit boundaries; no implementation claim.                                                                                                             | DECIDED           |
| D-016 | The brand accent is **B. Instrument blue** (`#1F5C8B` light, `#7FB3D9` dark).                                                    | Owner selection from the contrast-checked Direction candidates; strongest light-mode contrast and clean separation from warning/danger. | All UI, PDF, and PWA brand tokens use the values in `DESIGN.md` §1.2. Changing the accent requires a new owner decision and an ADR-0019 update.                               | DECIDED           |

---

## 2. Working assumptions

These are hypotheses or planning assumptions. They must be validated; they are not owner commitments.

| ID    | Assumption                                                                                                                                                                                                                       | Why it matters                               | Validation                                                                                                                                                                                                               |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A-001 | The beachhead is owner-operated installers/small teams of 1-5 technicians handling survey through handover.                                                                                                                      | Focuses MVP and pricing/seat model.          | 5-10 pilot interviews and observed jobs.                                                                                                                                                                                 |
| A-002 | The highest-value MVP loop is survey -> coverage design -> sizing -> bilingual quote, with lightweight commissioning/handover to close the job.                                                                                  | Prevents building a broad but shallow suite. | Pilot task completion and repeat use.                                                                                                                                                                                    |
| A-003 | Android is the dominant field device for the target users.                                                                                                                                                                       | Justifies Android-native-first.              | Pilot device survey.                                                                                                                                                                                                     |
| A-004 | Initial system scale is up to 100 organizations and 1,000 monthly active technicians.                                                                                                                                            | Informs single-VM pilot architecture.        | Instrument pilot usage; revisit before production.                                                                                                                                                                       |
| A-005 | The upstream CCTV camera database (`ch-bas`, pinned `v2.38.0`) is CC0 for its specification data per `LICENSE`/`package.json`, with GitHub licence metadata reporting `NOASSERTION` and trademarks remaining with manufacturers. | Legal and data-quality foundation.           | Release integrity and data profile measured on 2026-12-08 ([spike](testing/phase-0-equipment-data-spike.md)); licence/trademark review and pinned import remain required; do not treat CC0 data as trademark permission. |
| A-006 | Technicians can complete the core survey without a floor plan; a plan improves design but is not mandatory.                                                                                                                      | Keeps MVP usable on real sites.              | Field test with/without plan.                                                                                                                                                                                            |
| A-007 | A PWA can cover job viewing, handover, asset lookup, and maintenance updates acceptably on current iOS Safari.                                                                                                                   | Defines companion value.                     | Real iPhone tests; no parity assumption.                                                                                                                                                                                 |
| A-008 | Customer photos/signatures can be collected with consent and stored privately.                                                                                                                                                   | Enables evidence and handover.               | Legal/privacy review and pilot consent flow.                                                                                                                                                                             |
| A-009 | Manual pilot entitlements provisioned by an admin are acceptable while payments are deferred.                                                                                                                                    | Allows access control without billing.       | Owner approval of pilot onboarding.                                                                                                                                                                                      |
| A-010 | A single Oracle Always Free VM with backups is adequate for a small pilot.                                                                                                                                                       | Infrastructure plan.                         | Load test, disk/file growth, restore drill.                                                                                                                                                                              |
| A-011 | The project can use email/password for MVP and defer phone OTP until an SMS provider is approved.                                                                                                                                | Avoids unselected provider dependency.       | Owner security review; pilot user feedback.                                                                                                                                                                              |
| A-012 | A server-generated PDF with embedded Noto Sans Ethiopic can meet report quality needs.                                                                                                                                           | Report is core to handover.                  | PDF/font spike on ARM64 and real devices.                                                                                                                                                                                |
| A-013 | A separate React PWA is more reliable than Expo web export for the limited iOS companion.                                                                                                                                        | Offline/service-worker maturity.             | Phase 0 spike comparing both.                                                                                                                                                                                            |
| A-014 | A single source of truth for API contracts can be achieved with shared Zod/OpenAPI tooling.                                                                                                                                      | Prevents drift.                              | Spike NestJS/Zod/OpenAPI integration.                                                                                                                                                                                    |
| A-015 | Exact DORI/IEC thresholds can be licensed/reviewed and configured without reproducing a paid standard.                                                                                                                           | Legal and accuracy risk.                     | Standards review before display.                                                                                                                                                                                         |

---

## 3. Open decisions

| ID     | Decision needed                                                                     | Options / notes                                         | Proposed default                                                                                        | Blocks                                               | Owner                |
| ------ | ----------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | -------------------- |
| OD-001 | Final product name, logo, domain, support contact                                   | Accent resolved (D-016); identity elements remain       | Working title only; accent B in `DESIGN.md`                                                             | UI branding, PDFs, store listings, support           | Owner                |
| OD-002 | Subscription plan names, ETB prices, durations, entitlements, trial, grace, refunds | Commercial model; payments deferred                     | No prices shown; pilot entitlements only                                                                | Commercial launch, quote tax/terms, access messaging | Owner/finance        |
| OD-003 | Tax/VAT treatment and receipt wording                                               | Local accountant/legal review                           | Do not calculate tax until configured; show "not configured"                                            | Quote totals, invoices, reports                      | Owner/accountant     |
| OD-004 | Organization seat count, device-binding limit, transfer policy                      | Per-seat model confirmed; exact counts not set          | Configurable backend; no hardcoded values                                                               | Access UX, entitlement enforcement                   | Owner                |
| OD-005 | Offline entitlement grace duration and suspended/expired behavior                   | Balance field continuity and revenue protection         | Proposed short grace; no permanent offline unlock                                                       | Sync/authorization design                            | Owner                |
| OD-006 | Payment rails and merchant onboarding                                               | CBE route ambiguous; Telebirr/Chapa capabilities change | Manual CBE/Telebirr verification first when resumed                                                     | Payments only (deferred)                             | Owner + providers    |
| OD-007 | Native iOS strategy and Apple payment-policy position                               | PWA now; native later; StoreKit if required             | Keep PWA companion; separate ADR later                                                                  | Native iOS release                                   | Owner/legal          |
| OD-008 | Google Play distribution                                                            | Direct APK now; Play optional                           | Direct APK only for pilot                                                                               | Store listing, billing, update channel               | Owner                |
| OD-009 | Data hosting region, cross-border transfer, retention, privacy notice               | Oracle Johannesburg; Ethiopian PDP review required      | Pilot under reviewed notice; production gate                                                            | Pilot/production legal readiness                     | Owner/legal          |
| OD-010 | Amharic technical reviewer and approved glossary                                    | Need fluent speaker with CCTV familiarity               | Do not ship unreviewed production copy                                                                  | Localization release gate                            | Owner                |
| OD-011 | Equipment source version, licence, correction policy, verification rules            | Pin commit; CC0 check; curator workflow                 | Release integrity verified; import contract/fixtures drafted; do not publish until owner/legal sign-off | Catalogue, search, compatibility                     | Product/curator      |
| OD-012 | Email and SMS providers for verification/reset/reminders                            | Cost, delivery, Ethiopia coverage, privacy              | Email/password initially; admin-assisted pilot onboarding                                               | Registration, reset, notifications                   | Owner                |
| OD-013 | Commissioning test template and pass thresholds                                     | Field validation; manufacturer differences              | Core test set for MVP-lite                                                                              | Commission gate, handover                            | Product/field lead   |
| OD-014 | DORI/IEC standard licensing, labels, and exact thresholds                           | Licensed standard; no reproduction                      | Support both configurations; hide unreviewed values                                                     | Coverage results                                     | Product/legal        |
| OD-015 | Production hosting, availability, RPO/RTO, support SLA                              | Free tier unsuitable for production                     | Pilot only; paid host plan later                                                                        | Production launch                                    | Owner/ops            |
| OD-016 | Data retention/deletion schedule by data class                                      | Legal/audit needs; disputes                             | Minimize and document; no automatic deletion before policy                                              | Privacy, storage, deletion UX                        | Owner/legal          |
| OD-017 | Admin support access to customer jobs                                               | Privacy vs support need                                 | No default browse; narrowly scoped audited support tool later                                           | Admin scope                                          | Owner/security       |
| OD-018 | QR label printing workflow and sizes                                                | Printer compatibility                                   | Shareable/printable PDF sheet                                                                           | Handover UX                                          | Product              |
| OD-019 | Native app update mechanism and signing custody                                     | Direct APK distribution                                 | HTTPS manifest, checksum, in-app prompt; protected key                                                  | Android release                                      | Owner/engineering    |
| OD-020 | Exact pilot onboarding and entitlement process                                      | Who approves access, seats, duration                    | Admin-provisioned, audited                                                                              | Pilot access                                         | Owner                |
| OD-021 | Whether to use Expo web or separate React PWA                                       | Offline/service-worker trade-offs                       | Separate React PWA proposed                                                                             | PWA implementation                                   | Engineering          |
| OD-022 | PDF engine                                                                          | Ethiopic shaping, performance, licensing                | Spike before commitment                                                                                 | Reports/handover                                     | Engineering          |
| OD-023 | Local database encryption and app lock                                              | Device-loss risk vs complexity                          | No credentials; evaluate SQLCipher/biometric lock                                                       | Security design                                      | Security/engineering |
| OD-024 | AI provider/corpus/retention                                                        | Cost, privacy, Amharic quality                          | Deferred                                                                                                | AI only                                              | Owner                |

---

## 4. Blocked external dependencies

| ID    | Dependency                                       | Impact                                                    | Action needed                                                                                                                                                            |
| ----- | ------------------------------------------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| B-001 | Amharic technical reviewer                       | Production translations and PDFs cannot be approved       | Recruit and schedule review                                                                                                                                              |
| B-002 | Ethiopian legal/privacy counsel                  | Data residency, consent, retention, terms, breach process | Scope and engage counsel                                                                                                                                                 |
| B-003 | Real Android and iPhone devices                  | Camera, offline, font, install/update, PWA testing        | Obtain/budget devices                                                                                                                                                    |
| B-004 | Android signing/build toolchain/EAS access       | Signed APK cannot be produced                             | Set up verified pipeline                                                                                                                                                 |
| B-005 | Apple Developer/App Store Connect (future)       | Native iOS/TestFlight impossible                          | Defer; revisit with ADR                                                                                                                                                  |
| B-006 | Payment merchant accounts (future)               | No live payment integration                               | Defer; verify Telebirr/CBE/Chapa when resumed                                                                                                                            |
| B-007 | Google Play developer/merchant status (optional) | Play distribution uncertain                               | Research when considered                                                                                                                                                 |
| B-008 | Email/SMS provider                               | Verification, reset, reminders                            | Select and approve provider                                                                                                                                              |
| B-009 | Equipment source licence/version review          | Catalogue import cannot be published                      | Legal/trademark review of pinned v2.38.0; release integrity and data profile evidence exists ([spike](testing/phase-0-equipment-data-spike.md)); approval still required |
| B-010 | Pilot customers and consent                      | No field validation                                       | Recruit 5-10 pilot organizations                                                                                                                                         |
| B-011 | Oracle tenancy and region confirmation           | Hosting may not match assumptions                         | Provision/confirm quotas and region                                                                                                                                      |
| B-012 | Production hosting budget/contract               | Free tier unsuitable for paid launch                      | Decide paid plan                                                                                                                                                         |
| B-013 | PDF/Ethiopic font spike                          | Report quality unknown                                    | Prototype and test                                                                                                                                                       |
| B-014 | Device key/secure storage spike                  | Device-binding design uncertain                           | Prototype on real Android/iPhone                                                                                                                                         |
| B-015 | Store/payment policy review (future)             | Native iOS/payment UI blocked                             | Legal/platform review before coding                                                                                                                                      |

---

## 5. Conflicts with the master specification

| ID    | Specification position                                     | Current direction                                                | Handling                                                                                            | Status                                               |
| ----- | ---------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| C-001 | Android and iOS are equal first-class native targets.      | Android native first; iPhone PWA companion; native iOS deferred. | Recorded in ADR-0002 and ADR-0014; do not claim iOS parity; revisit native iOS with owner approval. | CONFLICT, accepted current scope; signatures pending |
| C-002 | Integrated and manual payments are part of the product.    | All payment work deferred.                                       | Keep entitlement seam; no payment schema/UI; separate phase and ADR when resumed.                   | CONFLICT, deferred                                   |
| C-003 | Proposed default is one active device per account.         | Organization subscription with seats; multiple accounts.         | Make seat/device limits backend-configurable; exact policy OPEN (OD-004).                           | CONFLICT, open                                       |
| C-004 | Admin includes payment reviewer, plans, payments, refunds. | No payment admin module in current phase.                        | Build admin without payment screens; add only after commercial approval.                            | CONFLICT, deferred                                   |
| C-005 | AI troubleshooting is a product module.                    | Deferred until a curated cited corpus and guardrails exist.      | Architecture boundary only; no AI endpoint or claims.                                               | CONFLICT, deferred                                   |
| C-006 | Site Agent and advanced diagnostics are in scope.          | Deferred.                                                        | Document future boundary and security constraints; no implementation.                               | CONFLICT, deferred                                   |
| C-007 | Native iOS distribution requires TestFlight/App Store.     | No native iOS release now.                                       | PWA companion only; no TestFlight claim.                                                            | CONFLICT, deferred                                   |
| C-008 | The specification includes Google Play as optional.        | Direct APK primary; Play deferred.                               | Release policy keeps Play out of MVP.                                                               | ALIGNED/DEFERRED                                     |

When resolving a conflict, update requirements, design, architecture, traceability, progress, and the relevant ADR. Do
not edit the master PDF.

---

## 6. Decisions still needed before specific phases

### Before MVP implementation

- OD-004 seats/device limits (at least configurable defaults).
- OD-008 Android distribution/update policy.
- OD-009 pilot privacy/legal scope.
- OD-010 Amharic reviewer.
- OD-011 equipment seed source/licence.
- OD-012 onboarding identity delivery.
- OD-013 commissioning test set.
- OD-014 coverage standards licensing.
- OD-019 signing custody.
- OD-020 pilot access process.
- OD-021 PWA implementation.
- OD-022 PDF engine.
- OD-023 local data protection.

### Before public/pilot release

- OD-001 name/logo/domain/support (accent resolved).
- OD-003 tax/quote wording.
- OD-005 offline grace.
- OD-015 hosting/availability/support.
- OD-016 retention/deletion.
- OD-017 support access.
- OD-018 QR label workflow.
- B-001 to B-014 as applicable.

### Before payments/native iOS

- OD-002 prices/plans/trial/refunds.
- OD-006 payment rails/merchant access.
- OD-007 Apple policy/StoreKit decision.
- B-005, B-006, B-015.
- Payment and store ADRs + end-to-end test evidence.

---

## 7. Approval log

No signed approval is recorded yet. Conversation records below are logged, but a signature is still required where a
decision must be frozen contractually. When an owner decision is made, append:

| Date       | ID        | Decision                                   | Approved by                 | Evidence/link               | Consequence               |
| ---------- | --------- | ------------------------------------------ | --------------------------- | --------------------------- | ------------------------- |
| 2026-12-07 | D-011     | Payments deferred for current product work | Owner (conversation record) | Blueprint approval context  | No payment UI/schema now  |
| 2026-12-07 | D-008     | Organization-owned subscription with seats | Owner (conversation record) | Blueprint approval context  | Seat-based access design  |
| 2026-12-07 | D-009     | Same ETB price everywhere                  | Owner (conversation record) | Blueprint approval context  | No channel pricing        |
| 2026-12-07 | D-012     | Oracle Free Tier pilot hosting             | Owner (conversation record) | Blueprint approval context  | Pilot-only hosting gate   |
| 2026-12-09 | Direction | Design Direction approved; begin Piece 0   | Owner (conversation record) | `DESIGN.md` §10, Piece 0 UI | Piece 0 reference UI only |

The approval log must be updated with names/dates before treating any item as contractually approved.

---

## 8. Assumption review triggers

Revisit this document when:

- A pilot customer describes a materially different workflow.
- Payment or native iOS work resumes.
- The equipment source licence/version changes.
- A standards interpretation changes.
- Real-device testing invalidates PWA or offline assumptions.
- Oracle quotas, region, or terms change.
- Legal review changes data-residency or consent requirements.
- A new platform/store policy affects distribution or purchase.
- A security review finds a tenant-isolation or secret-handling flaw.

**Document status:** Open decisions are not implementation approvals.
