# App Requirements

**Product:** CCTV Technician Assistant (working title)  
**Document:** Product requirements and acceptance baseline  
**Version:** 0.1 - blueprint for review  
**Date:** 2026-12-07  
**Owner:** Product owner (name not yet recorded)  
**Status:** Pre-code. All requirements are specified, planned, deferred, or blocked; none are implemented.

---

## 1. Purpose and scope

### 1.1 Purpose

This document converts the master specification and the approved 13-capability product blueprint into testable
requirements. It defines what the product must do for technicians, what is deliberately excluded, and how completion
will be judged.

The product is a **connected job file** for CCTV and security-system work. The job file spans:

```
Lead -> Survey -> Design -> Quote -> Install -> Commission -> Handover -> Maintain
```

Equipment intelligence, calculators, diagnostics, reports, and team review are capabilities **inside** that job, not
separate products.

### 1.2 Product promise

**Identify. Plan. Configure. Connect. Troubleshoot. Document.**

### 1.3 Source documents

1. `CCTV_Technician_Assistant_Master_Product_and_AI_Development_Specification_v2.pdf` - authoritative baseline.
2. `CCTV_Technician_Assistant_Master_AI_Coding_Agent_Prompt.md` - engineering and quality rules.
3. Approved owner decisions recorded in [assumptions and open decisions](../assumptions-and-open-decisions.md).
4. Research notes in `docs/research/` (to be completed and kept current).

### 1.4 Requirement language

- **MUST** - required for the stated release.
- **SHOULD** - expected unless a documented reason prevents it.
- **MAY** - optional or later.
- **MUST NOT** - prohibited.

Priority means product importance, not delivery order:

- **P0** - required for the MVP to be useful and safe.
- **P1** - required for a credible v1.
- **P2** - valuable after the core workflow is validated.
- **P3** - later or optional.

---

## 2. Problem, vision, and outcomes

### 2.1 Problem

Small CCTV installers in Ethiopia commonly run projects through a mixture of memory, phone calls, paper notes, chat
messages, spreadsheets, and ad hoc documents. That creates predictable failures:

- Survey assumptions are lost before design.
- Camera positions are chosen by habit rather than purpose and measurable coverage.
- Storage, bandwidth, PoE, and power are estimated inconsistently.
- Quotes are rebuilt manually, version control is weak, and scope drifts.
- Installation instructions are incomplete, causing return visits.
- Commissioning is a tick-box ritual with little evidence.
- Handover packs are inconsistent and asset records are not maintainable.
- Fault finding depends on whoever is available and repeats the same checks.
- Equipment information is scattered across PDFs, reseller pages, and memory.
- Bilingual documentation is an afterthought, so the field language and the customer language diverge.

### 2.2 Vision

A technician can walk into a site, capture evidence, design a defensible system, price it, install it, prove it works,
hand it over, and maintain it from one bilingual workspace - including when the connection is poor.

### 2.3 Product outcomes

| Outcome                 | Evidence of success                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------- |
| Job continuity          | Every stage artifact links to one job; no re-entry of core customer, site, or equipment data.           |
| Defensible design       | Every camera placement has a purpose, target distance, pixel-density result, and visible assumptions.   |
| Field usefulness        | Survey, design, quote, install, commissioning, and handover are usable offline on a real Android phone. |
| Commercial clarity      | Quote versions and approvals are traceable; prices are exact ETB values entered by the organization.    |
| Evidence-based handover | Commissioning results contain measured values and attachments; exceptions require a named reason.       |
| Maintainable systems    | Handover creates an asset register, QR labels, and a maintenance starting point.                        |
| Honest intelligence     | Unknown equipment fields remain unknown; compatibility results carry one of four evidence states.       |
| Language inclusion      | A user can complete the hero flow in Amharic or English, with technical identifiers preserved.          |
| Team accountability     | Review, approval, and stage changes record actor, role, time, and reason.                               |

### 2.4 Non-goals

The following are explicitly outside the current product scope:

- Live video monitoring, cloud recording, or a VMS replacement.
- General accounting, payroll, full inventory, procurement, or CRM.
- Equipment marketplace, resale, or affiliate pricing.
- Unauthorized network scanning, exploitation, or credential harvesting.
- Storing camera/NVR passwords in plaintext or exporting them to AI.
- A generic AI chatbot without a curated, cited corpus.
- Integrated or manual payment processing **in the current phase**.
- Native iOS release **in the current phase**.
- Guaranteed equipment compatibility without evidence.
- Legal advice, tax advice, or a claim of regulatory compliance.

---

## 3. Users, roles, and jobs to be done

### 3.1 Beachhead user

**Owner-operator installer / small team (1-5 technicians)** who surveys, quotes, installs, commissions, and maintains
small commercial and residential CCTV systems.

This beachhead is a hypothesis to validate. It is not presented as a statistically proven market segment.

### 3.2 Personas

| Persona                          | Context                                                         | Main needs                                                            | Frustrations                                                 |
| -------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------ |
| Owner-installer "Abel"           | Runs a small firm; sells and installs; often works from a phone | Fast survey, credible quote, margin visibility, professional handover | Rebuilding quotes; unpaid rework; disputes over scope        |
| Field installer "Hanna"          | On site, gloves, sunlight, intermittent data                    | Clear job pack, photos, offline checklists, minimal typing            | Vague instructions; forms that lose work; English-only tools |
| Commissioning technician "Dawit" | Proves the system and signs it off                              | Measured tests, evidence capture, exception control                   | Tick-box checklists; missing test data; blame after handover |
| Team lead "Meron"                | Reviews jobs and approves stages                                | Assignment, review queue, comments, audit trail                       | Work hidden in personal chats; no status visibility          |
| Customer contact                 | Pays for and receives the system                                | Clear scope, professional report, confidence and support              | Technical jargon; unclear limitations; poor documentation    |

### 3.3 Roles

Roles are organization-scoped. Platform administrators are separate from customer organizations.

| Role                | Core permissions                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Organization owner  | Manage organization, seats, members, roles, all jobs, reports, and settings. Cannot bypass platform security controls.                |
| Organization admin  | Manage members (except ownership transfer), jobs, assignments, review, reports, and organization settings allowed by policy.          |
| Technician          | Create and edit assigned jobs; capture survey, design, quote draft, install, commissioning, and maintenance evidence; request review. |
| Reviewer (optional) | Review and approve assigned stages; comment; cannot change commercial terms unless separately granted.                                |
| Viewer              | Read-only access to explicitly shared jobs and reports. No evidence mutation.                                                         |
| Platform admin      | Manage platform-level accounts, catalogue quality, releases, audit, and configuration. Payments are deferred.                         |
| Platform auditor    | Read-only access to audit records and operational reports.                                                                            |

### 3.4 Jobs to be done

- When I arrive at a site, I want a guided survey so I capture the facts that affect design before I forget them.
- When I design coverage, I want to connect each camera to a purpose and prove pixel density at the target.
- When I quote, I want the equipment, labor, and assumptions to flow from the design into a professional ETB document.
- When I install, I want a pack that tells me exactly what to mount, cable, address, and test.
- When I commission, I want to record what actually passed, what failed, and what the customer accepted.
- When I hand over, I want a labeled asset register and a report that reduces disputes.
- When something fails later, I want the history, tests, and a structured fault path.
- When I am offline, I want to keep working and know exactly what has synced.
- When I read a specification, I want to know whether it is verified, imported, inferred, or missing.

---

## 4. Scope and release boundaries

### 4.1 Current phase

**Phase 0:** requirements, design, architecture, source research, decision records, and spikes. No production feature is
implemented.

### 4.2 MVP

The MVP must prove one complete, valuable loop:

1. Create an organization, customer, site, and job.
2. Capture a structured survey offline.
3. Design camera purposes and coverage.
4. Run sizing calculations with visible assumptions.
5. Produce a bilingual ETB quote from the design.
6. Record quote approval.
7. Generate a lightweight installation pack.
8. Capture commissioning evidence and exceptions.
9. Complete handover, create assets, print/display QR labels, and generate a bilingual PDF.
10. Sync all of it without silent data loss or duplicate records.

### 4.3 MVP-lite boundaries

To avoid turning the first release into an unvalidated enterprise suite:

- Commissioning covers a core test set, not every possible device feature.
- Handover reports use a fixed professional template, not a full report designer.
- Team collaboration is limited to assignment, comments, review, and approvals.
- Maintenance is represented by a plan and first visit; the full scheduler is Phase 2.
- Equipment intelligence is seeded from a validated subset of the upstream catalogue, not the entire market.
- Diagnostics are manual and read-only; the Site Agent is deferred.
- No payment or subscription purchase flow.

### 4.4 Release map

| Capability                                  | MVP            | v1.1             | Later                        |
| ------------------------------------------- | -------------- | ---------------- | ---------------------------- |
| Connected job file, stages, evidence, audit | Yes            | -                | -                            |
| Structured survey                           | Yes            | -                | -                            |
| Coverage/DORI design                        | Yes            | -                | -                            |
| Sizing suite                                | Yes            | -                | -                            |
| Bilingual quote                             | Yes            | -                | -                            |
| Install pack                                | Lite           | Full             | -                            |
| Commissioning                               | Core tests     | Full wizard      | -                            |
| Handover, assets, QR, report                | Lite           | Full             | -                            |
| Maintenance                                 | Plan + history | Scheduler        | Recurring service operations |
| Team review                                 | Basic          | Full             | -                            |
| Equipment catalogue                         | Seed subset    | Quality workflow | Broad coverage               |
| Identification                              | Manual/search  | QR/barcode       | OCR where supported          |
| Fault finder                                | -              | -                | Yes                          |
| Diagnostics/Site Agent                      | -              | -                | Yes                          |
| AI troubleshooting                          | -              | -                | Deferred                     |
| Payments/subscriptions                      | Deferred       | Deferred         | Separate approval            |
| Native iOS                                  | Deferred       | Deferred         | Separate approval            |

---

## 5. The job-file model

### 5.1 Definition

A **job** is the central field-work record. It belongs to one organization, one customer, and one site. It can represent
an installation, a survey-only engagement, a service call, or a maintenance visit. A future `project_group` may connect
phased jobs, but must not duplicate the job file.

### 5.2 Stage definitions

| Stage      | Purpose                                                                      | Minimum gate evidence                                                                                               |
| ---------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Lead       | Capture demand, contact, site, and scope intent                              | Customer and site identified; consent to record; owner/assignee                                                     |
| Survey     | Capture site conditions and constraints                                      | Survey template complete for selected scope; at least one site photo; access/power/network notes; unknowns explicit |
| Design     | Turn survey into camera purposes, positions, coverage, and bill of materials | Each camera has purpose and target; coverage result or documented exception; design assumptions; bill of materials  |
| Quote      | Price the approved design and obtain customer decision                       | Versioned quote with ETB line items; tax treatment configured or marked not applicable; approval evidence           |
| Install    | Execute the approved scope and record deviations                             | Approved quote version; installation pack; assigned installer; task progress; as-built changes logged               |
| Commission | Prove system operation and record exceptions                                 | Required tests have results; failed tests have remediation/exception; evidence attached; sign-off                   |
| Handover   | Transfer the documented system and assets to the customer                    | Asset register; customer acceptance; report generated; known limitations; maintenance plan                          |
| Maintain   | Preserve history and schedule service                                        | Maintenance plan or explicit decline; asset history; next action                                                    |

Not every job needs every stage. A survey-only job may stop after Survey. A service job may begin at Maintain. The stage
template must support variants without inventing evidence.

### 5.3 Stage gates

- A stage transition MUST record actor, role, timestamp, previous stage, new stage, and optional reason.
- A gate MUST evaluate required fields and evidence for the selected job type.
- A failed gate MUST block the normal transition.
- An authorized owner/admin MAY record an exception with a reason, scope, approver, and timestamp. Exceptions MUST be
  visible in handover and reports.
- Evidence MUST NOT be deleted to make a gate pass. Superseded evidence is retained with a reason.
- A stage change MUST be idempotent and conflict-aware when offline.
- Gates SHOULD warn where data is unverified, not silently treat it as verified.

### 5.4 Evidence hierarchy

| Level    | Meaning                                                       | Presentation                                                         |
| -------- | ------------------------------------------------------------- | -------------------------------------------------------------------- |
| Measured | Captured by the app or entered with units from a defined test | Show value, unit, method, timestamp, actor                           |
| Attached | Photo, file, signature, or external record                    | Show preview, hash, upload state, source                             |
| Declared | Technician statement or customer confirmation                 | Show "declared", actor, time; not styled as measurement              |
| Imported | Source dataset or document                                    | Show source, version, last verified; do not imply local verification |
| Inferred | Derived by a rule or calculation                              | Show formula/assumption and "estimate" label                         |
| Unknown  | Missing or unverified                                         | Show "Unknown" / "Not supplied"; never blank-as-zero                 |

---

## 6. Functional requirements

Requirements are grouped by capability. Every requirement inherits the status of its release row unless explicitly
marked.

### 6.1 Identity, organization, and access

**Outcome:** The right people can access the right organization's work, on registered devices, without the client being
the security boundary.

| ID      | Requirement                                                                                                                                                                                                  | Priority | Release         | Status   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | --------------- | -------- |
| IDN-001 | A user MUST authenticate with a verified identifier and a secure credential or approved identity flow. Email/password is the proposed MVP baseline; phone OTP is deferred until an SMS provider is approved. | P0       | MVP             | PROPOSED |
| IDN-002 | Passwords MUST be hashed with Argon2id or an approved maintained equivalent.                                                                                                                                 | P0       | MVP             | PLANNED  |
| IDN-003 | Sessions MUST use short-lived access tokens and rotating refresh tokens with revocation.                                                                                                                     | P0       | MVP             | PLANNED  |
| IDN-004 | Admin accounts MUST support MFA. TOTP is the proposed baseline; SMS OTP is not sufficient alone.                                                                                                             | P0       | v1.1            | PLANNED  |
| IDN-005 | An organization MUST own the subscription/entitlement; multiple members MAY access it according to roles and seat limits.                                                                                    | P0       | Commercial seam | DECIDED  |
| IDN-006 | Seat count, device-binding limit, and transfer policy MUST be backend-configured. Exact values are OPEN.                                                                                                     | P0       | Commercial seam | OPEN     |
| IDN-007 | A mobile installation MUST register a generated key pair and complete a backend challenge/response. A MAC address MUST NOT be used as identity.                                                              | P0       | MVP             | PLANNED  |
| IDN-008 | A user MUST be able to view and revoke registered devices/sessions.                                                                                                                                          | P0       | MVP             | PLANNED  |
| IDN-009 | All protected actions MUST be authorized server-side against organization membership, role, resource ownership, and entitlement.                                                                             | P0       | MVP             | PLANNED  |
| IDN-010 | Authentication and authorization failures MUST NOT reveal whether another organization's resource exists.                                                                                                    | P0       | MVP             | PLANNED  |
| IDN-011 | Admin roles MUST be least-privilege and audited. The current admin roles are platform admin and read-only auditor; payment reviewer is deferred with payments.                                               | P0       | MVP/v1.1        | PLANNED  |
| IDN-012 | Sign-out MUST invalidate the local session and clear sensitive cached data according to policy, while preserving unsynced work only if the user explicitly chooses and the data is protected.                | P0       | MVP             | PLANNED  |

**Acceptance criteria**

- A technician from organization A receives a not-found response, not organization B's job data, when requesting a
  cross-organization job ID.
- Revoking a device invalidates its refresh token and blocks protected API access after the access token expires at the
  configured short lifetime.
- A role without quote approval permission cannot approve a quote through the UI or a direct API call.
- Auth events and device revocations appear in the audit trail without logging passwords or token values.

### 6.2 Connected job file and stages

**Outcome:** Every artifact and action belongs to one job, with visible status and an auditable path from lead to
maintenance.

| ID      | Requirement                                                                                                                                                | Priority | Release | Status  |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------- | ------- |
| JOB-001 | The system MUST create one job file with a human-readable reference and an immutable internal ID.                                                          | P0       | MVP     | PARTIAL |
| JOB-002 | A job MUST reference an organization, customer, site, job type, assignee, and current stage.                                                               | P0       | MVP     | PARTIAL |
| JOB-003 | Customers and sites MUST be reusable across jobs without duplicating identity.                                                                             | P0       | MVP     | PARTIAL |
| JOB-004 | The job MUST expose a stage rail with completed, current, blocked, and upcoming stages.                                                                    | P0       | MVP     | PARTIAL |
| JOB-005 | Stage transitions MUST enforce the configured gate, role, and evidence rules.                                                                              | P0       | MVP     | PARTIAL |
| JOB-006 | Authorized exceptions MUST be recorded with reason, scope, approver, and timestamp.                                                                        | P0       | MVP     | PLANNED |
| JOB-007 | Every artifact (photo, note, survey answer, design, calculation, quote, test, report, signature) MUST link to a job and the stage in which it was created. | P0       | MVP     | PLANNED |
| JOB-008 | The job timeline MUST be append-only for material events and MUST show actor, time, event type, and affected entity.                                       | P0       | MVP     | PARTIAL |
| JOB-009 | The app MUST show the next required action and any blockers on the job overview.                                                                           | P0       | MVP     | PARTIAL |
| JOB-010 | Job creation and mutation MUST be idempotent to survive retries and duplicate sync delivery.                                                               | P0       | MVP     | PLANNED |
| JOB-011 | Jobs MUST be searchable by customer, site, reference, stage, assignee, and date.                                                                           | P0       | MVP     | PARTIAL |
| JOB-012 | Archiving MUST hide a job from normal lists without destroying evidence or audit history. Hard deletion requires a retention policy and privileged action. | P0       | MVP     | PLANNED |
| JOB-013 | As-built deviations MUST link to the design item they replace and state whether customer approval is required.                                             | P0       | MVP     | PLANNED |
| JOB-014 | The system MUST distinguish local-only, pending-sync, synced, failed, and conflict states on the job.                                                      | P0       | MVP     | PARTIAL |

**Acceptance criteria**

- Creating a job offline assigns a stable local ID, displays a pending-sync state, and does not create a duplicate after
  three retries and a mid-sync app termination.
- Moving from Survey to Design without required survey fields fails with a clear list of missing items.
- An owner can record an exception with a reason; the exception appears in the job timeline and handover report.
- Two technicians editing the same stage gate offline result in a visible conflict, not silent overwrite.
- The job timeline can reconstruct who changed stage, when, and why.

### 6.3 Structured site survey

**Outcome:** The technician captures the facts that drive design, installation, safety, and customer expectations before
leaving the site.

| ID      | Requirement                                                                                                                                           | Priority | Release  | Status  |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | ------- |
| SRV-001 | Survey MUST use a versioned template selected by job type.                                                                                            | P0       | MVP      | PLANNED |
| SRV-002 | Survey MUST capture customer goals, areas/rooms, camera locations, mounting heights, target distances, and viewing purposes.                          | P0       | MVP      | PLANNED |
| SRV-003 | Survey MUST capture power availability, outlet/UPS location, network entry, switch location, cabling paths, and existing infrastructure.              | P0       | MVP      | PLANNED |
| SRV-004 | Survey MUST capture lighting day/night, backlight, obstructions, hazards, weather exposure, and access constraints.                                   | P0       | MVP      | PLANNED |
| SRV-005 | Survey MUST capture existing cameras, NVRs, switches, cabling, credentials-handling notes, and reuse constraints without storing plaintext passwords. | P0       | MVP      | PLANNED |
| SRV-006 | Each camera position MUST support photos, a sketch/floor-plan marker, notes, and a voice note.                                                        | P0       | MVP      | PLANNED |
| SRV-007 | Floor plans SHOULD support image upload and optional scale calibration. Calibration is required before scaled measurements are claimed.               | P1       | v1.1     | PLANNED |
| SRV-008 | Unknown or unverified answers MUST be explicitly markable. The app MUST NOT default an unknown measurement to zero.                                   | P0       | MVP      | PLANNED |
| SRV-009 | Survey completeness MUST be visible and distinguish required, recommended, and unknown items.                                                         | P0       | MVP      | PLANNED |
| SRV-010 | A survey summary MUST be reviewable and printable/exportable.                                                                                         | P1       | MVP-lite | PLANNED |
| SRV-011 | Customer consent for photos, data processing, and report use MUST be captured where required by policy. Exact legal wording requires review.          | P0       | MVP      | BLOCKED |
| SRV-012 | Survey edits MUST autosave locally and preserve an audit trail of material changes.                                                                   | P0       | MVP      | PLANNED |

**Acceptance criteria**

- A technician can complete the core survey in airplane mode, force-close the app, reopen it, and recover all answers
  and photos.
- A required field left unknown shows "Unknown" and blocks the relevant gate unless an exception is recorded.
- A camera position without a purpose or target is flagged before Design.
- Photo capture failure due to denied permission offers manual attachment and clear recovery guidance.
- Survey data is scoped to the job and cannot be read by another organization.

### 6.4 Purpose-based coverage and DORI

**Outcome:** Camera placement is justified by what the customer needs to see, with calculated pixel density and explicit
assumptions.

| ID      | Requirement                                                                                                                                                                                   | Priority | Release  | Status  |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | ------- |
| COV-001 | Each camera design item MUST have a purpose selected from an approved set: overview, detect, observe, recognize, identify, or a custom reviewed purpose.                                      | P0       | MVP      | PLANNED |
| COV-002 | The app MUST calculate horizontal field of view from sensor width and focal length, and vertical field of view from sensor height and focal length.                                           | P0       | MVP      | PLANNED |
| COV-003 | The app MUST calculate coverage width/depth at a stated target distance and the resulting horizontal pixel density (px/m).                                                                    | P0       | MVP      | PLANNED |
| COV-004 | The app MUST compare the result with the selected standard and show pass, marginal, fail, or insufficient data.                                                                               | P0       | MVP      | PLANNED |
| COV-005 | The app MUST support DORI (2014) and IEC 62676-4:2025 threshold sets as separately labelled configurations. Values must be sourced and versioned, not hardcoded in UI text.                   | P0       | MVP      | PLANNED |
| COV-006 | Sensor dimensions, resolution, lens, and model data MUST come from a verified equipment record or manual entry; they MUST NOT be inferred from marketing megapixels.                          | P0       | MVP      | PLANNED |
| COV-007 | Calculations MUST display all assumptions: target distance, sensor size, focal length, resolution, aspect ratio, mounting height, and standard edition.                                       | P0       | MVP      | PLANNED |
| COV-008 | The design MUST visualize the approximate coverage cone on a floor plan or sketch when a plan is available. The visualization is an estimate, not a photorealistic simulation.                | P1       | MVP/v1.1 | PLANNED |
| COV-009 | The design MUST flag blind spots, overlapping coverage, and cameras whose target is outside the estimated cone.                                                                               | P1       | v1.1     | PLANNED |
| COV-010 | The app MUST NOT imply that "identify" equals facial recognition or guaranteed identification. It is a pixel-density criterion subject to lighting, angle, compression, and scene conditions. | P0       | MVP      | PLANNED |
| COV-011 | As-built changes to lens, position, or target distance MUST trigger a recompute and show the resulting status.                                                                                | P1       | v1.1     | PLANNED |
| COV-012 | Coverage inputs and results MUST be saved with the job and quoted/design version.                                                                                                             | P0       | MVP      | PLANNED |

**Reference formulas and rules**

```
HFOV = 2 x atan(sensorWidth / (2 x focalLength))
VFOV = 2 x atan(sensorHeight / (2 x focalLength))
coverageWidth = 2 x distance x tan(HFOV / 2)
pixelsPerMetre = horizontalPixels / coverageWidth
```

- DORI 2014 criteria researched: Detect 25 px/m, Observe 62.5 px/m, Recognize 125 px/m, Identify 250 px/m.
- IEC 62676-4:2025 research indicates seven levels at approximately 20, 40, 80, 125, 250, 500, and 1500 px/m. The exact
  edition, definitions, and licensing MUST be verified before shipping labels or thresholds. Do not reproduce the
  standard.
- Distance is measured from the camera to the target plane. The UI SHOULD show horizontal distance and
  mounting-height-adjusted slant distance where relevant.
- Results are estimates. Lighting, motion blur, WDR, compression, lens distortion, angle, and obstructions can
  invalidate a nominal result.
- Threshold configuration MUST carry a source reference and effective date.

**Acceptance criteria**

- A 4 MP camera with a manually entered 1/2.8" sensor and 4 mm lens displays the calculated HFOV and px/m at 10 m, with
  the full formula and assumptions available.
- Changing the purpose from Detect to Identify changes the required threshold and result without changing hardware
  inputs.
- Missing sensor size produces "Insufficient data", not a guessed result.
- Switching between DORI and IEC labels changes the threshold set and the visible standard label; results are never
  blended silently.
- A user can see why a camera failed and what variable would need to change, without the app claiming a guaranteed
  real-world outcome.

### 6.5 Sizing suite

**Outcome:** The technician can size storage, bandwidth, PoE, UPS, and materials with transparent formulas and
assumptions.

| ID      | Requirement                                                                                                                                                                       | Priority | Release | Status  |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------- | ------- |
| SIZ-001 | The app MUST provide storage, bandwidth, PoE, UPS, cable/material, and lens/FOV calculators.                                                                                      | P0       | MVP     | PLANNED |
| SIZ-002 | Every calculator MUST document inputs, units, formula, assumptions, and limitations in-product.                                                                                   | P0       | MVP     | PLANNED |
| SIZ-003 | Calculations MUST use metric units by default and MUST display the unit beside every value.                                                                                       | P0       | MVP     | PLANNED |
| SIZ-004 | Storage MUST support bitrate-based and resolution/frame-rate-based estimation where the latter has a defined formula. Unknown codec efficiency MUST NOT be invented.              | P0       | MVP     | PLANNED |
| SIZ-005 | Storage MUST include configurable recording hours, retention days, camera count, overhead, and audio where applicable.                                                            | P0       | MVP     | PLANNED |
| SIZ-006 | Bandwidth MUST show aggregate camera bitrate, recording/stream overhead, headroom, and comparison with the specified uplink or switch capacity.                                   | P0       | MVP     | PLANNED |
| SIZ-007 | PoE MUST show per-device draw, PoE class/standard where known, switch budget, port count, and a configurable planning reserve. Cable and temperature assumptions MUST be visible. | P0       | MVP     | PLANNED |
| SIZ-008 | UPS MUST show load, target runtime, inverter efficiency, depth of discharge, battery voltage, and resulting Ah/Wh as estimates.                                                   | P1       | v1.1    | PLANNED |
| SIZ-009 | Cable/material output MUST include measured runs, configurable slack/service loops, connectors, mounts, junction boxes, and accessories.                                          | P0       | MVP     | PLANNED |
| SIZ-010 | Calculator results MUST be saveable to the job as an input/result snapshot.                                                                                                       | P0       | MVP     | PLANNED |
| SIZ-011 | Editing a snapshot MUST create a new revision; it MUST NOT silently rewrite a quote-linked result.                                                                                | P0       | MVP     | PLANNED |
| SIZ-012 | Inputs MUST be validated for positive values, sensible bounds, and unit consistency.                                                                                              | P0       | MVP     | PLANNED |
| SIZ-013 | Results MUST be labelled "estimate" and MUST NOT be presented as an installation guarantee.                                                                                       | P0       | MVP     | PLANNED |

**Reference formulas**

```
Storage GB = cameras x bitrateMbps x 3600 x hoursPerDay x retentionDays / 8 / 1000
Storage with overhead = baseGB x (1 + overheadFraction)
Aggregate bandwidth = sum(camera bitrateMbps)
Design bandwidth = aggregate x (1 + headroomFraction)
UPS battery Wh = loadW x runtimeHours / (inverterEfficiency x depthOfDischarge)
Battery Ah = batteryWh / batteryVoltage
```

- Default overhead/headroom values are engineering assumptions, not standards. They MUST be editable and visible.
- PoE class limits and cable derating must reference the applicable IEEE standard and manufacturer data. Do not hardcode
  a universal cable limit.
- Storage estimates must account for recording mode (continuous, scheduled, motion) only where the calculation
  explicitly models it.

**Acceptance criteria**

- A 16-camera, 4 Mbps, 24-hour, 30-day estimate produces the expected base GB and shows overhead.
- Changing retention from 30 to 60 days approximately doubles the result and is reflected in the saved snapshot.
- A PoE budget that exceeds the switch budget is visually blocked or flagged with the exact shortfall.
- Calculator output in Amharic keeps formulas, units, and technical identifiers consistent with English.
- A quote generated from a sizing snapshot can show which snapshot/version it used.

### 6.6 Bilingual quotation

**Outcome:** A professional, versioned ETB quotation is generated from the job file without re-entry, with scope and
assumptions visible.

| ID      | Requirement                                                                                                                                                               | Priority | Release  | Status  |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | ------- |
| QTE-001 | A quote MUST be generated from the current design/bill of materials and MAY add labor, services, and custom lines.                                                        | P0       | MVP      | PLANNED |
| QTE-002 | Quote currency MUST be ETB. Amounts MUST use integer minor units or exact decimal arithmetic; binary floating point MUST NOT be used for money.                           | P0       | MVP      | PLANNED |
| QTE-003 | The same ETB price MUST apply to every channel and payment method. No hidden channel markup is permitted.                                                                 | P0       | MVP      | DECIDED |
| QTE-004 | Prices MUST be entered or approved by the organization; the system MUST NOT invent market prices or supplier costs.                                                       | P0       | MVP      | DECIDED |
| QTE-005 | A quote MUST have a version, status, issue date, validity period, customer, site, scope, line items, quantities, unit prices, totals, assumptions, exclusions, and terms. | P0       | MVP      | PLANNED |
| QTE-006 | Quote statuses MUST include draft, issued, accepted, rejected, expired, and superseded.                                                                                   | P0       | MVP      | PLANNED |
| QTE-007 | Issuing a quote MUST freeze its version. Changes require a new version with a reason.                                                                                     | P0       | MVP      | PLANNED |
| QTE-008 | Customer acceptance MUST record method, actor, timestamp, and optional evidence (signature/photo). It MUST NOT claim payment.                                             | P0       | MVP      | PLANNED |
| QTE-009 | Tax treatment MUST be configurable. The applicable rate and legal wording are OPEN and MUST NOT be guessed.                                                               | P0       | MVP      | BLOCKED |
| QTE-010 | Optional internal cost and margin fields MUST be permission-controlled and MUST NOT appear on the customer PDF.                                                           | P1       | v1.1     | PLANNED |
| QTE-011 | A discount or manual price override SHOULD require a reason and appropriate role.                                                                                         | P1       | v1.1     | PLANNED |
| QTE-012 | The quote PDF MUST be available in Amharic and English, preserve model identifiers, and use Ethiopic-capable fonts.                                                       | P0       | MVP      | PLANNED |
| QTE-013 | The PDF MUST show assumptions, exclusions, and limitations so that the customer is not misled about coverage or outcomes.                                                 | P0       | MVP      | PLANNED |
| QTE-014 | Quote data MUST remain available offline after first sync; PDF generation MAY be deferred until online.                                                                   | P1       | MVP/v1.1 | PLANNED |
| QTE-015 | No payment instructions, "paid" state, or subscription checkout may be shown in the current phase.                                                                        | P0       | Current  | DECIDED |

**Acceptance criteria**

- A quote created from a design includes every design item once, with editable quantity and unit price, and calculates
  line and grand totals exactly in ETB.
- Issuing version 1 and then changing a price creates version 2 while preserving version 1 and its PDF hash/reference.
- The customer PDF contains no internal cost or margin fields.
- The Amharic PDF renders all Ethiopic glyphs correctly on a real device and does not show missing-glyph boxes.
- An accepted quote remains accepted after sync conflict; a later change is a new version, not a mutation of the
  accepted record.

### 6.7 Installation job pack

**Outcome:** The installer knows what to do, where, with which materials, and how to record reality when it differs from
the plan.

| ID      | Requirement                                                                                                                                         | Priority | Release  | Status  |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | ------- |
| INS-001 | The job pack MUST be generated from the approved quote/design version and show that version.                                                        | P0       | MVP-lite | PLANNED |
| INS-002 | The pack MUST include scope, camera positions, mounting heights, coverage targets, cable routes, equipment list, IP plan, and customer constraints. | P0       | MVP-lite | PLANNED |
| INS-003 | The IP plan MUST support subnet, VLAN, address, device role, and notes, with duplicate-address warnings inside the job.                             | P1       | v1.1     | PLANNED |
| INS-004 | The app MUST provide a task checklist with assignee, status, blocker reason, and evidence.                                                          | P0       | MVP-lite | PLANNED |
| INS-005 | Installation progress MUST be visible to the team lead without asking the installer for a status call.                                              | P1       | v1.1     | PLANNED |
| INS-006 | As-built deviations MUST require a reason and link to the design item; changes affecting coverage MUST trigger recomputation.                       | P0       | MVP-lite | PLANNED |
| INS-007 | Photos and notes MUST be linked to the job and stage, with timestamp and upload state.                                                              | P0       | MVP      | PLANNED |
| INS-008 | Safety guidance MUST be general, caveated, and locale-reviewed; it MUST NOT replace site-specific risk assessment.                                  | P0       | MVP-lite | PLANNED |
| INS-009 | The pack MUST NOT contain camera/NVR passwords or secret keys. Credential handover is handled outside the app.                                      | P0       | MVP      | PLANNED |
| INS-010 | The installer MUST be able to record a blocked task without marking the job complete.                                                               | P0       | MVP-lite | PLANNED |

**Acceptance criteria**

- An installer can view the pack offline and mark tasks complete with photos.
- A cable route or camera position changed on site appears as a deviation linked to the original design.
- A blocked task requires a reason and remains visible on the job overview.
- The IP plan warns about a duplicate address within the same job without pretending to scan the customer's network.

### 6.8 Commissioning evidence

**Outcome:** Handover is based on measured tests and explicit exceptions, not optimistic checkboxes.

| ID      | Requirement                                                                                                                                                      | Priority | Release  | Status  |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | ------- |
| COM-001 | Commissioning MUST use a versioned test template appropriate to the installed scope.                                                                             | P0       | MVP-lite | PLANNED |
| COM-002 | Core tests MUST cover visual/mounting, power, network link, stream view, recording, playback, time/NTP, and storage health.                                      | P0       | MVP-lite | PLANNED |
| COM-003 | Additional tests SHOULD cover motion/analytics, audio, remote access, UPS, firmware/security hardening, and customer scenario acceptance.                        | P1       | v1.1     | PLANNED |
| COM-004 | A test result MUST record pass, fail, not-applicable, or waived, plus actor and time.                                                                            | P0       | MVP-lite | PLANNED |
| COM-005 | A pass that requires a measurement MUST include the value and unit, not only a checkbox.                                                                         | P0       | MVP-lite | PLANNED |
| COM-006 | Evidence photos/files MUST be attached where the template requires them.                                                                                         | P0       | MVP-lite | PLANNED |
| COM-007 | A fail MUST require a description and either remediation or a recorded exception accepted by an authorized role.                                                 | P0       | MVP-lite | PLANNED |
| COM-008 | Retests MUST append new results; original failed evidence MUST NOT be erased.                                                                                    | P0       | MVP-lite | PLANNED |
| COM-009 | The gate to Handover MUST evaluate required tests and exceptions.                                                                                                | P0       | MVP-lite | PLANNED |
| COM-010 | The app MUST NOT claim that a stream, recording, playback, or remote-access test passed without evidence from an actual test or explicit technician declaration. | P0       | MVP      | PLANNED |
| COM-011 | Commissioning MUST NOT store camera passwords in test notes or export them to a report.                                                                          | P0       | MVP      | PLANNED |

**Acceptance criteria**

- A recording test cannot be marked passed without a recorded playback observation or an explicit waived/declaration
  status.
- A failed network test blocks handover until remediation or an exception is approved.
- A retest preserves the first failure and adds a new result with a timestamp.
- The commissioning report lists exceptions and unsupported tests without hiding them.

### 6.9 Handover, asset register, and QR

**Outcome:** The customer receives a documented, maintainable system; the technician creates a durable asset base for
future service.

| ID      | Requirement                                                                                                                                                                                    | Priority | Release  | Status  |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | ------- |
| HND-001 | Handover MUST generate an asset register from installed equipment with asset ID, model, serial where available, location, IP where applicable, install date, warranty note, and status.        | P0       | MVP-lite | PLANNED |
| HND-002 | Each asset MUST have a QR code that resolves to an authorized asset view. The QR MUST NOT encode passwords or sensitive credentials.                                                           | P0       | MVP-lite | PLANNED |
| HND-003 | QR labels SHOULD be printable or displayable for label printers/screens; the MVP may show a shareable label sheet.                                                                             | P1       | v1.1     | PLANNED |
| HND-004 | Handover MUST capture customer acceptance with name, role, signature/photo or explicit digital confirmation, and timestamp.                                                                    | P0       | MVP-lite | PLANNED |
| HND-005 | The handover report MUST be available in Amharic and English and include scope, equipment, coverage summary, tests, exceptions, limitations, IP inventory where safe, and support information. | P0       | MVP-lite | PLANNED |
| HND-006 | The report MUST NOT disclose internal cost/margin or credentials.                                                                                                                              | P0       | MVP      | PLANNED |
| HND-007 | Handover MUST create a maintenance starting point or record that maintenance was declined.                                                                                                     | P0       | MVP-lite | PLANNED |
| HND-008 | Asset history MUST be append-only for service events and linked to jobs.                                                                                                                       | P0       | MVP-lite | PLANNED |
| HND-009 | Asset ownership and site association MUST be organization-scoped and auditable.                                                                                                                | P0       | MVP      | PLANNED |
| HND-010 | The asset QR view MUST require authentication unless a separately approved, limited customer-share feature exists.                                                                             | P0       | MVP      | PLANNED |
| HND-011 | The report MUST show evidence status and exceptions in plain language, not only raw test codes.                                                                                                | P0       | MVP-lite | PLANNED |

**Acceptance criteria**

- Completing handover creates one asset per installed item and prevents accidental duplicate asset creation on retry.
- Scanning an asset QR opens the asset only for an authorized member of the owning organization.
- The PDF report contains the selected language, preserves model numbers, and includes exceptions and limitations.
- A customer acceptance is stored with timestamp and cannot be silently replaced; corrections are appended with a
  reason.

### 6.10 Maintenance engine

**Outcome:** Handover becomes an ongoing service relationship with history, schedules, and evidence.

| ID      | Requirement                                                                                                             | Priority | Release       | Status  |
| ------- | ----------------------------------------------------------------------------------------------------------------------- | -------- | ------------- | ------- |
| MNT-001 | A maintenance plan MUST support recurrence, start date, duration, scope, assigned technician, and reminder preferences. | P1       | v1.1          | PLANNED |
| MNT-002 | Maintenance visits MUST support due, overdue, completed, skipped, and cancelled states.                                 | P1       | v1.1          | PLANNED |
| MNT-003 | A visit MUST use a versioned checklist and record findings, measurements, photos, and recommendations.                  | P1       | v1.1          | PLANNED |
| MNT-004 | A fault found during maintenance MUST be linkable to a fault case and an asset.                                         | P1       | v1.1          | PLANNED |
| MNT-005 | Service history MUST be visible per asset and per site.                                                                 | P1       | v1.1          | PLANNED |
| MNT-006 | Reminder delivery channels (push, SMS, email) are OPEN; no channel may be promised before provider approval.            | P1       | v1.1          | OPEN    |
| MNT-007 | Maintenance MUST NOT imply remote monitoring or automatic fault detection.                                              | P1       | v1.1          | DECIDED |
| MNT-008 | A maintenance plan MAY be created during handover; decline MUST be recorded explicitly.                                 | P1       | MVP-lite/v1.1 | PLANNED |

**Acceptance criteria**

- A handover creates a plan with a due date and assigned technician.
- An overdue visit appears on the dashboard and does not disappear when the device is offline.
- Completing a visit appends history to each affected asset and preserves prior visits.
- Skipping a visit requires a reason and is visible in the service history.

### 6.11 Fault finder

**Outcome:** Technicians can follow a structured, safe diagnostic path instead of guessing.

| ID      | Requirement                                                                                                                                                                   | Priority | Release  | Status   |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | -------- |
| FLT-001 | Fault trees MUST cover at least no video, poor image, camera offline, network/PoE fault, recording/playback failure, storage fault, time mismatch, and remote-access failure. | P1       | Phase 3  | PLANNED  |
| FLT-002 | A tree MUST be versioned, source-reviewed, and owned by a named curator.                                                                                                      | P1       | Phase 3  | PLANNED  |
| FLT-003 | A step MUST state what to check, how to check it, expected result, safety note, and next branch.                                                                              | P1       | Phase 3  | PLANNED  |
| FLT-004 | The app MUST record measurements and observations as evidence.                                                                                                                | P1       | Phase 3  | PLANNED  |
| FLT-005 | Recommendations MUST distinguish confirmed cause, probable cause, and next test.                                                                                              | P1       | Phase 3  | PLANNED  |
| FLT-006 | The tool MUST default to read-only and MUST require explicit confirmation before any write action.                                                                            | P1       | Phase 3  | PLANNED  |
| FLT-007 | Fault reports MUST be shareable/exportable without secrets or unnecessary customer PII.                                                                                       | P1       | Phase 3  | PLANNED  |
| FLT-008 | AI-generated diagnosis is out of scope for this capability; any future AI must cite curated sources and follow the AI guardrails.                                             | P1       | Phase 3+ | DEFERRED |

**Acceptance criteria**

- A no-video tree leads to distinct branches for power, link, addressing, stream, and recorder issues, with observed
  evidence at each step.
- The UI never tells a user to disable security controls or expose a device to the internet as a first-line fix.
- A completed fault case produces a history entry and report without leaking credentials.

### 6.12 Honest equipment intelligence

**Outcome:** Equipment records help decisions while making provenance, verification, and missing data unmistakable.

| ID      | Requirement                                                                                                                                                           | Priority | Release     | Status  |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------- | ------- |
| EQP-001 | The catalogue MUST support cameras, NVRs/DVRs, PoE switches, and relevant network/security devices.                                                                   | P1       | Phase 1/3   | PLANNED |
| EQP-002 | Equipment records MUST preserve upstream source, source URL, upstream version/commit, last verified date, verification status, and imported/curated fields.           | P1       | Phase 3     | PLANNED |
| EQP-003 | Missing specifications MUST display "Unknown" or "Not supplied"; they MUST NOT be inferred from similar models without an explicit inference label.                   | P0       | Phase 3     | PLANNED |
| EQP-004 | Search MUST support brand, model, alias, partial model, and known identifiers, with ranked candidates and visible ambiguity.                                          | P1       | Phase 3     | PLANNED |
| EQP-005 | Filters MUST include type, resolution, connectivity, PoE, night vision, protocol, audio, rating, and verification status where data exists.                           | P1       | Phase 3     | PLANNED |
| EQP-006 | Compatibility results MUST use exactly four states: documented compatible, likely compatible - test required, known limitation, insufficient data.                    | P1       | Phase 3     | PLANNED |
| EQP-007 | Each compatibility result MUST explain the basis and link evidence/source.                                                                                            | P1       | Phase 3     | PLANNED |
| EQP-008 | The catalogue MUST NOT redistribute manuals, images, or data without verified rights.                                                                                 | P0       | Phase 3     | PLANNED |
| EQP-009 | Imports MUST be staged, validated, normalized, deduplicated, reproducible, and reportable before publication.                                                         | P1       | Phase 3     | PLANNED |
| EQP-010 | User corrections MUST be reviewable and auditable; an unverified correction must not silently become fact.                                                            | P1       | Phase 3     | PLANNED |
| EQP-011 | The app MUST NOT hardcode historical dataset counts or imply complete market coverage.                                                                                | P0       | Phase 3     | PLANNED |
| EQP-012 | QR/barcode identification SHOULD be supported for app-generated asset labels and any confirmed standard formats. Manufacturer QR standardization MUST NOT be assumed. | P1       | Phase 3     | PLANNED |
| EQP-013 | OCR MAY extract label fields where the platform supports the script. Ethiopic OCR is not assumed; manual entry and confidence confirmation are required.              | P2       | Phase 3+    | PLANNED |
| EQP-014 | Model data used by coverage calculations MUST show verification status and allow manual override with an assumption note.                                             | P0       | MVP/Phase 3 | PLANNED |

**Acceptance criteria**

- A search for a partial model returns ranked candidates and never fabricates a missing model.
- A camera detail screen shows the source and last verified date for every imported technical field.
- A compatibility result with no evidence returns "Insufficient data", not "compatible".
- Importing the same upstream version twice produces no duplicate normalized models and reports the skipped records.
- An OCR/manual candidate requires user confirmation before it becomes the job's equipment record.

### 6.13 Offline work and synchronization

**Outcome:** Core field work survives poor connectivity without silent loss, duplication, or unauthorized permanent
access.

| ID      | Requirement                                                                                                                                      | Priority | Release | Status  |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | ------- | ------- |
| OFF-001 | The mobile app MUST use local SQLite with typed repositories and schema migrations.                                                              | P0       | MVP     | PARTIAL |
| OFF-002 | The app MUST validate data at boundaries with Zod or an equivalent runtime schema; the local database MUST NOT be the only validation layer.     | P0       | MVP     | PARTIAL |
| OFF-003 | Local writes MUST enter an explicit durable outbox with operation ID, entity, base version, payload, dependency, attempt count, and error.       | P0       | MVP     | PARTIAL |
| OFF-004 | The app MUST display local-only, pending-sync, syncing, synced, failed, and conflict states.                                                     | P0       | MVP     | PLANNED |
| OFF-005 | Sync MUST be idempotent and safe to retry after app termination.                                                                                 | P0       | MVP     | PLANNED |
| OFF-006 | The app MUST apply a documented conflict policy by entity and field; it MUST NOT use blind last-write-wins for stage gates, approvals, or money. | P0       | MVP     | PLANNED |
| OFF-007 | Evidence and audit events MUST be append-only and MUST NOT be lost to a conflict.                                                                | P0       | MVP     | PLANNED |
| OFF-008 | Attachments MUST upload separately with resumable/retryable behavior and local hash/state.                                                       | P0       | MVP     | PLANNED |
| OFF-009 | The app MUST support a bounded offline entitlement cache; the backend remains authoritative. The grace duration is OPEN.                         | P0       | MVP     | BLOCKED |
| OFF-010 | Sign-out or device revocation MUST clear protected local data where policy requires; unsynced work handling is an explicit user flow.            | P0       | MVP     | PLANNED |
| OFF-011 | The app MUST warn before destructive local storage actions and must not silently evict unsynced evidence.                                        | P0       | MVP     | PLANNED |
| OFF-012 | Sync MUST resume after airplane mode, unstable connections, clock skew, and duplicate delivery.                                                  | P0       | MVP     | PLANNED |
| OFF-013 | The app MUST NOT claim synced status until the server acknowledges the exact operation and version.                                              | P0       | MVP     | PLANNED |

**Acceptance criteria**

- Create a job, survey, photos, and a quote draft offline; sync; force close mid-sync; reopen; sync again. No duplicate
  job, quote, or asset is created.
- Two devices edit the same quote line offline; the conflict is visible and the money total is not silently overwritten.
- An unsynced photo is never removed by cache eviction.
- A revoked device cannot keep using protected features indefinitely after reconnecting and refreshing entitlement.
- Airplane-mode, timeout, 409, 500, and token-expiry paths each show a distinct, actionable state.

### 6.14 Team review and approval

**Outcome:** Small teams can divide work, review evidence, and approve stages with accountability.

| ID      | Requirement                                                                                           | Priority | Release         | Status  |
| ------- | ----------------------------------------------------------------------------------------------------- | -------- | --------------- | ------- |
| TEA-001 | An organization MUST support multiple members with roles and job assignments.                         | P0       | MVP             | PLANNED |
| TEA-002 | A technician MUST be able to request review for a stage or artifact.                                  | P1       | v1.1            | PLANNED |
| TEA-003 | Reviewers MUST be able to comment, request changes, approve, or reject with a reason.                 | P1       | v1.1            | PLANNED |
| TEA-004 | Approval MUST record actor, role, timestamp, artifact version, and comment.                           | P1       | v1.1            | PLANNED |
| TEA-005 | A material edit after approval MUST invalidate or require re-approval according to a documented rule. | P1       | v1.1            | PLANNED |
| TEA-006 | The team dashboard MUST show assigned, blocked, awaiting review, and overdue work.                    | P1       | v1.1            | PLANNED |
| TEA-007 | Seat limits MUST be enforced server-side; a seat overage must not silently grant access.              | P1       | Commercial seam | PLANNED |
| TEA-008 | Comments and review decisions MUST be in the job timeline and auditable.                              | P1       | v1.1            | PLANNED |

**Acceptance criteria**

- A reviewer sees the exact artifact version they approved.
- Editing an approved quote creates a new version and marks the prior approval as superseded.
- A blocked job with no reason is not allowed.
- A user removed from the organization loses access on the next authorization check, while audit history remains.

### 6.15 Admin dashboard

**Outcome:** Operations can manage accounts, catalogue quality, releases, announcements, and audit without direct
database edits. Payment modules remain absent until approved.

| ID      | Requirement                                                                                                                            | Priority | Release         | Status   |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------- | -------- |
| ADM-001 | The admin app MUST be a separate responsive React web application with backend-enforced RBAC.                                          | P0       | MVP             | PLANNED  |
| ADM-002 | Admin MUST support user/organization search, status, membership, and support notes with appropriate permissions.                       | P0       | MVP             | PLANNED  |
| ADM-003 | Admin MUST support device/session visibility and revocation.                                                                           | P0       | MVP             | PLANNED  |
| ADM-004 | Admin MUST support catalogue import status, provenance, correction review, verification, and data-quality reports.                     | P1       | Phase 3         | PLANNED  |
| ADM-005 | Admin MUST support release metadata, minimum versions, notes, and download links; release artifact management may be manual initially. | P1       | v1.1            | PLANNED  |
| ADM-006 | Admin MUST support announcements, help content, and translation metadata.                                                              | P2       | v1.1            | PLANNED  |
| ADM-007 | Admin MUST expose a read-only audit log with filtering and export controls.                                                            | P0       | MVP             | PLANNED  |
| ADM-008 | Admin actions MUST be audited with actor, role, target, before/after summary, timestamp, and reason where required.                    | P0       | MVP             | PLANNED  |
| ADM-009 | Admin MUST require MFA for privileged roles before production.                                                                         | P0       | Production gate | PLANNED  |
| ADM-010 | Payment review, plans, prices, refunds, and subscription lifecycle screens MUST NOT be built in the current phase.                     | P0       | Current         | DEFERRED |
| ADM-011 | Admin MUST not expose secrets, full payment payloads, or camera passwords.                                                             | P0       | MVP             | PLANNED  |
| ADM-012 | Admin MUST be keyboard navigable and accessible.                                                                                       | P1       | MVP             | PLANNED  |

**Acceptance criteria**

- An auditor can trace a user suspension to an actor, time, reason, and affected sessions.
- A support operator cannot grant themselves a higher role.
- Admin table pagination/filtering works without direct database access.
- The deployed admin app does not ship provider secrets or private object-storage keys.

### 6.16 Platform and distribution

| ID      | Requirement                                                                                                                                | Priority | Release | Status   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------- | ------- | -------- |
| PLT-001 | Android MUST be a native Expo/React Native app distributed as a signed APK for approved direct distribution.                               | P0       | MVP     | DECIDED  |
| PLT-002 | The APK MUST be signed with a protected keystore; signing credentials MUST NOT be committed or shipped in the app.                         | P0       | MVP     | PLANNED  |
| PLT-003 | Updates MUST use a documented version/build policy, minimum supported version, HTTPS download, release notes, and checksum.                | P0       | MVP     | PLANNED  |
| PLT-004 | A Google Play listing is optional and deferred; no Play billing is assumed.                                                                | P2       | Later   | DEFERRED |
| PLT-005 | iPhone support MUST be delivered as an installable PWA companion for the pilot, with explicitly limited capabilities.                      | P0       | MVP     | DECIDED  |
| PLT-006 | Native iOS MUST NOT be claimed as available until an Apple Developer account, distribution path, and payment-policy decision are approved. | P0       | Current | BLOCKED  |
| PLT-007 | The PWA MUST work on current iOS Safari with supported screen sizes and must degrade clearly where browser APIs are unavailable.           | P0       | MVP     | PLANNED  |
| PLT-008 | The app MUST support deep links for jobs, assets, and review requests without allowing unauthorized access.                                | P1       | v1.1    | PLANNED  |
| PLT-009 | Push notifications MAY be added only after platform permission, delivery, and privacy behavior are verified on physical devices.           | P1       | v1.1    | OPEN     |
| PLT-010 | The app MUST display its version, build, environment, and sync status in a support screen.                                                 | P0       | MVP     | PLANNED  |
| PLT-011 | No distribution method may be described as available until it has actually been tested.                                                    | P0       | Current | DECIDED  |

**Acceptance criteria**

- A signed APK installs and updates on a clean physical Android device; the version is visible in-app.
- The PWA installs to the iOS home screen, opens authenticated, and clearly states unsupported capabilities.
- A download or update failure produces a safe, actionable message and never corrupts installed data.
- No store listing, TestFlight build, or native iOS artifact is claimed without a dated release record.

---

## 7. Bilingual requirements

### 7.1 Mandatory behavior

- Supported locales are Amharic (`am`) and English (`en`).
- Language choice MUST be offered at onboarding and in settings.
- The preference MUST persist locally and on the server. The conflict rule when signing in on another device is
  PROPOSED: server preference wins after explicit user confirmation; local preference wins for the current offline
  session.
- All user-facing strings MUST come from typed translation resources. Hardcoded UI text is prohibited.
- Dates, numbers, units, and ETB currency MUST be localized. Technical identifiers, model names, protocols, commands,
  IPs, serials, and manufacturer names MUST remain unchanged.
- Validation, errors, empty states, loading, offline, permission, notifications, help, quote, and report text MUST be
  localized.
- Amharic is left-to-right. The app MUST NOT enable RTL layout for Amharic.
- Amharic labels may use the English technical term in parentheses where that improves field comprehension.
- AI-generated translations MUST NOT be shipped as production copy without fluent technical review.

### 7.2 Typography and layout

- Use a verified Ethiopic/Ge'ez-capable font. Noto Sans Ethiopic is the proposed family, subject to licence and
  rendering verification.
- Test glyph coverage, line height, baseline alignment, text input, PDF embedding, and fallback on physical Android and
  iPhone/PWA.
- Avoid fixed-height text containers; Amharic labels may wrap differently.
- Support dynamic text scaling without clipped controls.
- PDFs MUST embed or reliably reference the font; missing glyph boxes are a release blocker.

### 7.3 Translation quality gate

Before production:

- A fluent Amharic speaker with technical familiarity reviews the glossary and all production strings.
- Reviewer name, date, scope, and unresolved terms are recorded.
- Screenshots at large text on a small device are reviewed for truncation.
- The quote/report templates are checked in both languages for numbering, dates, currency, and technical identifiers.

### 7.4 Initial glossary

These are draft terms, not approved translations.

| English       | Amharic draft | Note                                                  |
| ------------- | ------------- | ----------------------------------------------------- |
| Camera        | ካሜራ           | Keep technical model names unchanged                  |
| Network       | ኔትወርክ         |                                                       |
| Installation  | ገጠማ           | Review in context                                     |
| Resolution    | የምስል ጥራት      | Literal "image quality"; may need technical qualifier |
| IP address    | አይፒ አድራሻ      |                                                       |
| Power supply  | የኃይል አቅርቦት    |                                                       |
| Storage       | የማከማቻ አቅም     |                                                       |
| Job           | የሥራ ፋይል       | "Work file"; review with users                        |
| Survey        | የቦታ ጥናት       |                                                       |
| Quote         | የዋጋ መጠየቂያ     |                                                       |
| Commissioning | የሙከራ ማጠናቀቂያ   | Draft; needs technical review                         |
| Handover      | የሥራ ክሊፍ       | Draft; review                                         |
| Maintenance   | ጥገና           |                                                       |
| Fault         | ብልሽት          |                                                       |
| Coverage      | የሽፋን መጠን      |                                                       |
| Evidence      | ማስረጃ          |                                                       |

---

## 8. Data, evidence, and reporting rules

- Timestamps are stored in UTC and displayed in the user's selected/device timezone with an explicit timezone label
  where ambiguity matters.
- Money uses ETB and exact decimal/integer minor-unit storage. No floating point.
- Measurements store a canonical unit and display unit; conversions must be tested.
- Every imported equipment fact carries provenance and verification status.
- Evidence is append-only. Corrections append a new version/record with reason and actor.
- Reports are generated from a specific job/quote/design/test version and retain a reference to that version.
- PDFs include page numbers, report ID, generated time, language, organization identity, and a clear
  "estimate/limitations" section where applicable.
- PII minimization applies to photos, serial numbers, IP addresses, customer contacts, and signatures.
- Deleting a customer/job requires a policy that preserves statutory/audit obligations and prevents orphaned evidence.
  Exact retention is OPEN.
- Exports must be authorized, audited, encrypted in transit, and access-limited.

---

## 9. Non-functional requirements

### 9.1 Performance budgets

These are initial engineering targets to validate on a defined reference device, not customer promises.

| ID      | Requirement                                  | Target                                                              |
| ------- | -------------------------------------------- | ------------------------------------------------------------------- |
| NFR-001 | Cold app start on a mid-range Android device | <= 3 seconds to usable cached shell                                 |
| NFR-002 | Cached job screen render                     | <= 1 second after navigation                                        |
| NFR-003 | Local search over a seeded catalogue         | <= 300 ms for common queries                                        |
| NFR-004 | Quote/report PDF generation                  | <= 10 seconds for a typical 32-camera job                           |
| NFR-005 | Sync batch acknowledgement                   | <= 5 seconds p95 on a stable connection, excluding file upload      |
| NFR-006 | Crash-free sessions during pilot             | Measured and reviewed; no unsupported claim before telemetry exists |

### 9.2 Accessibility

- Target WCAG 2.2 AA for admin and applicable mobile guidance.
- Minimum 48 x 48 dp touch targets for field actions.
- Do not rely on color alone for pass/fail/status.
- Support screen readers, focus order, labels, hints, errors, and dynamic text.
- Test outdoor contrast, one-handed use, and gloved operation.
- Provide captions/transcripts where media guidance is added; voice notes are optional input, not a requirement.

### 9.3 Reliability and data safety

- No silent data loss on crash, low storage, network loss, or app termination.
- Attachment and outbox states are recoverable.
- Server mutations are transactional.
- Backups and restore tests are required before production.
- Sync conflicts are surfaced, not hidden.
- The app must remain usable for cached read-only work when the backend is unavailable, subject to entitlement policy.

### 9.4 Security and privacy

- Backend authorization is authoritative for every organization-scoped resource.
- TLS is required for all network traffic; no cleartext exceptions in production.
- Secrets never appear in source, logs, screenshots, analytics, or client bundles.
- File uploads are type/size validated, stored privately, scanned where supported, and served through short-lived
  authorized access.
- Admin MFA is required before production.
- Camera/NVR credentials are not stored by the MVP. Future credential features require an approved encrypted design and
  threat review.
- Network diagnostics require explicit authorization and scope; default read-only.
- Ethiopian privacy and data-protection obligations require qualified review before production. Oracle Johannesburg
  hosting is not a compliance conclusion.
- Audit logs cover authentication, authorization changes, payments (when resumed), stage transitions, approvals,
  exports, device revocation, and catalogue corrections.

### 9.5 Maintainability and operability

- Type-check, lint, format, unit/integration tests, and build checks run in CI.
- One package manager; one ORM/query layer; no second local ORM.
- API contracts are typed and documented with OpenAPI.
- Database migrations are versioned and reviewed.
- Structured logs include request ID, actor ID where appropriate, route, status, and latency, with redaction.
- Health endpoints exist for API, database, storage, and workers.
- Minimum supported app version is enforced server-side once releases exist.
- Feature flags are server-controlled and audited.

### 9.6 Capacity and availability

- Initial planning baseline: up to 100 organizations and 1,000 monthly active technicians. This is a design assumption
  to validate, not a market forecast.
- Pilot has no availability SLA.
- Production availability, RPO, and RTO targets require an owner decision and a hosting plan that is not dependent on a
  no-SLA free tier.
- File storage growth and export volume must be monitored; Oracle Always Free storage limits are a known pilot
  constraint.

---

## 10. Acceptance and definition of done

A feature is done only when:

1. Its requirements and acceptance criteria are implemented and reviewed.
2. Unit, integration, and relevant E2E tests pass.
3. Type-check, lint, formatting, migrations, and build pass.
4. Amharic and English states are present; production strings have human review.
5. Loading, empty, error, offline, permission, pending, and success states exist.
6. Backend authorization and audit behavior are tested.
7. Security, privacy, accessibility, and data-retention implications are reviewed.
8. Documentation, traceability, and [progress](../progress.md) are updated.
9. Known limitations and blocked items are stated explicitly.
10. No fabricated data, price, compatibility claim, credential, or success state is present.

### 10.1 MVP release gate

- Hero flow completes on a physical Android device, including offline capture and sync.
- PWA companion completes its explicitly limited read/update path on a physical iPhone.
- A fresh install can create an organization, customer, site, job, survey, design, quote, install record, commissioning
  record, handover, assets, and PDF.
- Amharic rendering is verified on both platforms and reviewed by a fluent technical reviewer.
- No payment or purchase UI is present.
- Data isolation, authorization, sync conflicts, file access, and audit trails pass security tests.
- Backup/restore and a rollback rehearsal are completed for the pilot environment.
- Production blockers in [assumptions and open decisions](../assumptions-and-open-decisions.md) are either resolved or
  explicitly accepted for pilot-only use.

---

## 11. Explicitly out of scope for MVP

- Integrated or manual payments, subscription purchase, invoices, refunds, and receipts.
- Native iOS app and App Store/TestFlight release.
- AI assistant and Amharic speech transcription.
- Automated ONVIF/RTSP discovery from the phone as a guaranteed capability.
- Site Agent hardware and installation.
- Full OCR support for Ethiopic labels.
- Live video, cloud recording, and remote monitoring.
- Inventory accounting, procurement, payroll, and general CRM.
- Customer self-service portal.
- Marketplace, affiliate pricing, or supplier price feeds.
- Multi-country tax and currency support.
- Report designer and custom template builder.
- Advanced analytics dashboards.

---

## 12. Assumptions and open decisions

See [assumptions and open decisions](../assumptions-and-open-decisions.md) for the maintained log. Decisions that
directly block requirements include:

IDs below match the central [decision log](../assumptions-and-open-decisions.md); that log is authoritative for status
and ownership.

| ID     | Decision                                                                   | Impact                               |
| ------ | -------------------------------------------------------------------------- | ------------------------------------ |
| OD-001 | Final product name, logo, domain, support contact (accent resolved)        | UI branding, PDFs, stores            |
| OD-002 | Subscription plans, ETB prices, trial, grace, refunds                      | Commercial UI, entitlement messaging |
| OD-003 | Tax/VAT treatment and receipt wording                                      | Quote tax fields, reports            |
| OD-004 | Organization seat count and device-binding/transfer rules                  | Access control, membership UX        |
| OD-005 | Offline entitlement grace duration                                         | Entitlement enforcement UX           |
| OD-006 | Payment rails and merchant accounts                                        | Payments only; deferred              |
| OD-007 | Native iOS strategy and Apple policy position                              | PWA scope, future native work        |
| OD-009 | Data hosting region, cross-border transfer, retention, and privacy wording | Oracle pilot, consent, deletion      |
| OD-010 | Amharic reviewer and approved glossary                                     | Production localization              |
| OD-011 | Equipment source version, licence, and correction policy                   | Catalogue import                     |
| OD-012 | Email and SMS providers                                                    | Verification, reset, reminders       |
| OD-013 | Commissioning test template and pass thresholds                            | Commissioning gate                   |
| OD-014 | DORI/IEC standard licensing, labels, and thresholds                        | Coverage results                     |
| OD-015 | Production availability/RPO/RTO and paid hosting                           | Operations and release               |
| OD-016 | Retention/deletion schedule by data class                                  | Privacy, storage, deletion UX        |
| OD-019 | Native app update mechanism and signing custody                            | Android release                      |
| OD-020 | Pilot onboarding and entitlement process                                   | Pilot access                         |
| OD-021 | PWA implementation choice                                                  | PWA implementation                   |
| OD-022 | PDF engine                                                                 | Reports and handover                 |
| OD-023 | Local database encryption and app lock                                     | Security design                      |

---

## 13. Risks

| Risk                                                         | Likelihood               | Impact   | Mitigation                                                            |
| ------------------------------------------------------------ | ------------------------ | -------- | --------------------------------------------------------------------- |
| Scope expands into a full CRM/VMS/accounting suite           | High                     | High     | Enforce job-file MVP and explicit non-goals                           |
| Offline sync causes duplicates or lost evidence              | Medium                   | High     | Durable outbox, idempotency, per-entity conflict policy, chaos tests  |
| DORI/IEC results are presented as guarantees                 | Medium                   | High     | Visible assumptions, standard labels, limitations, review             |
| Equipment data is wrong or stale                             | High                     | High     | Provenance, verification status, correction workflow, seed subset     |
| Amharic translations are poor or unreviewed                  | High                     | High     | Technical reviewer, glossary, device rendering tests                  |
| Android direct APK distribution creates update/security risk | Medium                   | High     | Signing, HTTPS, checksums, minimum version, release runbook           |
| PWA cannot match native field behavior                       | High                     | Medium   | Explicit companion scope; test on real iPhone; no parity claim        |
| Oracle free tier is reclaimed or lacks capacity              | Medium                   | High     | Pilot-only gate, backups, monitoring, paid host plan                  |
| Ethiopian data-protection compliance is unresolved           | High                     | High     | Local counsel, data map, retention, regional review before production |
| Payment/store policy is guessed                              | Certain if attempted now | High     | Payments deferred; ADR required before any purchase UI                |
| Camera credentials leak                                      | Low/Medium               | High     | Do not store in MVP; secure secret architecture later                 |
| Site Agent exposes a customer LAN                            | Low before launch        | Critical | Deferred; threat model, outbound only, scoped authorization           |
| Users distrust AI/compatibility claims                       | Medium                   | Medium   | Evidence states, sources, human confirmation                          |
| Low-end devices cannot handle PDFs/photos                    | Medium                   | Medium   | Performance budgets, file compression, real-device tests              |
| Team seats/commercial model is unclear                       | High                     | Medium   | Configurable backend; no hardcoded plans or prices                    |

---

## 14. Traceability

The maintained mapping is in [requirements traceability](../requirements-traceability.md). It links:

- Master specification section -> requirement IDs.
- Requirement -> design screen/component.
- Requirement -> architecture component/data entity.
- Requirement -> test case/evidence.
- Requirement -> release phase/status.

**Document status:** Requirements baseline for review. Any change requires an explicit decision, traceability update,
and progress entry.
