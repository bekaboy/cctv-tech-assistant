# App Design

**Product:** CCTV Technician Assistant (working title)  
**Document:** Product design and experience blueprint  
**Version:** 0.2 - blueprint for review  
**Date:** 2026-12-07  
**Status:** Pre-code. All screens and flows are proposed until validated with technicians and approved.  
**Precedence:** [DESIGN.md](../../DESIGN.md) is the binding visual contract;
[ui-execution-spec.md](ui-execution-spec.md) is the binding screen-execution contract. Where this blueprint conflicts
with either, they win. Banned patterns from earlier drafts have been removed.

---

## 1. Design mandate

Design a **field instrument**, not a dashboard that happens to run on a phone.

The technician is often standing on a ladder, holding a camera, wearing gloves, working in bright sun or a dark ceiling
void, and may have no usable connection. The interface must:

- Make the next action obvious.
- Survive interruption and resume without losing work.
- Show what is known, estimated, missing, or synced.
- Keep technical identifiers exact while explaining them bilingually.
- Use evidence capture as a first-class interaction, not a hidden attachment field.
- Avoid decorative complexity that slows field work.

The design quality bar is professional utility: clear hierarchy, strong contrast, predictable navigation, large touch
targets, and calm handling of failure.

---

## 2. Experience principles

### 2.1 One job, one thread

Every screen answers: **which job am I in, which stage, and what happens next?** Features never feel like separate apps.
Survey answers feed design; design feeds quote; quote feeds install; install feeds commissioning; commissioning feeds
handover and maintenance.

### 2.2 Evidence has a shape

Photos, measurements, signatures, and notes look different. A measured value shows a unit and method. A declared
statement is labelled as declared. An imported specification shows its source. A missing field says "Unknown". The
interface must never make a guess look like a measurement.

### 2.3 Progressive depth

The common path is short. Advanced inputs are available without cluttering the first screen. A technician can complete a
small job with defaults and open "Assumptions" or "Advanced" when needed.

### 2.4 Offline is visible, not embarrassing

Local-only, pending, syncing, synced, failed, and conflict states are ordinary text-and-dot states and sheets. The app
does not pretend to be online, and it does not block field work because the network is absent.

### 2.5 Bilingual by construction

Amharic and English share one layout system. Nothing is designed in English and "translated later". Text containers
wrap, technical names stay exact, and the Ethiopic font is part of the component system, not a special case.

### 2.6 Safety before cleverness

Network and configuration guidance defaults to read-only. Destructive or security-weakening actions require explicit
confirmation, scope, and explanation. The product never recommends exposing a camera or NVR directly to the public
internet.

### 2.7 Field calm

No noisy charts, no confetti, no fake progress. Success is a clear completed state with evidence, not an animation.
Errors say what happened, what was preserved, and what to do next.

---

## 3. Contexts of use

| Context              | Design implication                                                      |
| -------------------- | ----------------------------------------------------------------------- |
| Bright outdoor light | High contrast, large type, avoid pale gray text, strong primary buttons |
| Dark ceiling/riser   | Dark theme support, torch shortcut, avoid pure-white flashes            |
| Gloves               | 48 dp minimum targets, generous spacing, no tiny steppers               |
| One hand             | Primary actions in lower thumb zone, bottom sheets for quick tasks      |
| Interrupted work     | Autosave, resume state, background upload, no modal traps               |
| Poor connectivity    | Local-first states, explicit sync, no spinner-only screens              |
| Customer present     | Professional summary/report views, no internal cost visible             |
| Team review          | Clear version, reviewer comments, approval state                        |
| Low-end device       | Lightweight screens, compressed images, no heavy animation              |
| Amharic reader       | Ethiopic font, 1.5-1.6 line height, longer labels, no RTL               |
| English reader       | Same information architecture; technical terms unchanged                |

---

## 4. Information architecture

### 4.1 Primary navigation

Five bottom tabs:

| Tab           | Purpose                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------- |
| **Today**     | What needs attention now: next actions, due maintenance, reviews, sync status, quick create |
| **Jobs**      | Search, filter, and open job files across stages                                            |
| **Equipment** | Search the catalogue, scan a label/QR, review specifications and compatibility              |
| **Tools**     | Calculators, design helpers, fault finder (later), diagnostics (later)                      |
| **More**      | Organization, team, language, devices, reports, help, settings, version                     |

A global **+** action is available from Today and Jobs for "New job", "New customer", and "Quick survey". It must not
float over critical controls or the keyboard.

### 4.2 Navigation map

```
Onboarding
  Language -> Welcome -> Sign in / Create account -> Organization -> Device registration -> Permissions -> Today

Today
  Next action row -> Job
  Due maintenance -> Job/visit
  Review requests -> Review
  Sync panel -> Sync details
  Announcement -> Detail
  + -> New job / customer / quick survey

Jobs
  Search / filters
  Job list -> Job detail
                  Overview
                  Survey
                  Design (coverage + sizing)
                  Quote
                  Install
                  Commission
                  Handover
                  Maintain
                  Files
                  Activity

Equipment
  Search / filters -> Model detail -> Sources / Compatibility / Add to job
  Scan -> Resolve candidate -> Confirm -> Model/job
  Compare -> Compare models

Tools
  Coverage calculator
  Storage calculator
  Bandwidth calculator
  PoE calculator
  UPS calculator
  Cable/material estimator
  Lens/FOV comparison
  Fault finder (later)
  Diagnostics (later)
  Templates / help

More
  Organization and team
  Subscription / access (status only; no purchase UI)
  Language
  Devices and sessions
  Offline and storage
  Reports
  Help and support
  Privacy and terms
  About / version / environment
```

### 4.3 Navigation rules

- Job detail preserves the selected stage when returning from a child screen.
- Back always returns to the logical parent; unsaved forms prompt only when data would be lost.
- Deep links require authentication and organization authorization.
- Stage tabs do not hide incomplete prerequisites. A locked stage explains why.
- The customer-facing report preview is a distinct mode with no internal cost/margin.
- Admin navigation is separate and never shipped inside the mobile bundle.

---

## 5. Onboarding

### 5.1 Flow

1. **Language selection** - Amharic / English, with the device locale suggested but not forced.
2. **Value orientation** - three short panels: job file, evidence-backed design, offline field use. Skippable.
3. **Sign in / create account** - email/password proposed; phone is contact data. Social login is not required.
4. **Organization setup** - create a new organization or accept an invitation. Organization name, country (Ethiopia
   default), and timezone.
5. **Role and profile** - name, phone (optional), role/title, profile photo optional.
6. **Device registration** - generate installation key, register with backend, show device name. Explain device/session
   management.
7. **Permissions** - camera, notifications (optional), files. Request in context later where possible.
8. **First job** - create a job, open a demo job, or import a customer. Demo data is clearly labelled and never mistaken
   for real work.

### 5.2 Rules

- The language choice applies immediately and persists.
- A user can skip optional profile fields.
- Permission denial does not trap onboarding; the app explains what will be unavailable.
- Device registration failure offers retry and support information; it does not fake success.
- No subscription price, trial, or payment CTA appears in the current phase.

---

## 6. Today

### 6.1 Structure

1. **Header** - organization, date or job context, sync status text and dot, notification/settings. No greeting.
2. **Next action** - the most important job action, with stage and blocker.
3. **My work** - assigned jobs grouped by "Needs action", "In progress", "Awaiting review".
4. **Due and overdue** - maintenance visits; hidden in MVP if maintenance is not enabled.
5. **Quick actions** - new job, quick survey, scan equipment.
6. **Offline queue** - pending uploads/operations with a clear "Sync now" action.
7. **Announcements** - dismissible, localized.

### 6.2 Empty and error states

- No jobs: explains the first job flow and offers "Create job" and "Open sample job".
- No connection: still shows cached work; banner says "Offline - changes saved on this device."
- Sync failed: shows affected item count and a review action, not a generic toast that disappears.
- Permission denied: explains the specific capability and a settings shortcut.

---

## 7. Jobs

### 7.1 Job list

Each job row shows:

- Job reference and customer/site.
- Current stage as plain state text.
- Next action or blocker.
- Assignee and last activity.
- Sync/offline state if not synced.
- Risk flags: missing survey, failed test, quote expired.

Filters: stage, assignee, customer, site, date, sync state, job type. Search covers reference, customer, site, and
equipment model. Saved filters are v1.1.

### 7.2 Job detail

**Header**

- Job reference, customer, site, stage state text.
- Overflow: edit, duplicate as template, archive, export.
- Sync state and last saved.

**Stage rail**

A horizontal, scrollable rail on phones; all stages visible on tablet. Completed stages show a check; current is
highlighted; blocked stages show a lock with reason. The rail is navigation, not a progress decoration.

**Overview**

- Next action row.
- Stage gate checklist summary.
- Key contacts and site access notes.
- System summary: camera count, purposes, storage estimate, quote status, open exceptions.
- Recent activity.
- Attachments needing upload.

**Section navigation**

Overview, Survey, Design, Quote, Install, Commission, Handover, Maintain, Files, Activity. Sections appear according to
job type and stage, but completed evidence remains accessible.

### 7.3 Stage transition sheet

- Shows requirements met and missing.
- Explains who can approve.
- Allows an authorized exception with reason and scope.
- Confirms the resulting next action.
- Is idempotent and handles a sync conflict by showing both versions.

### 7.4 Activity

A readable timeline, not a raw audit dump: "Hanna added 3 survey photos", "Dawit approved commissioning with 1
exception", "Quote v2 issued". Technical audit detail is available to authorized users.

---

## 8. Survey

### 8.1 Survey shell

- Progress: required complete, recommended complete, unknown count.
- Section list with status and jump navigation.
- Autosave indicator: "Saved on device" / "Synced".
- "Add photo", "Add voice note", "Mark unknown" always reachable.
- Template version shown in the footer.

### 8.2 Sections

1. **Customer goals** - what the system must achieve, priorities, budget sensitivity (optional, no invented ranges),
   language for report.
2. **Site and access** - address, contact, access constraints, working hours, permits, safety notes.
3. **Areas and camera positions** - room/zone, purpose, mounting surface/height, target, distance, obstructions, light.
4. **Power** - source, outlets, UPS, circuit notes, cable route, isolation.
5. **Network** - entry point, router/switch location, existing IP ranges, VLAN, internet, Wi-Fi, cabling.
6. **Existing equipment** - cameras, recorders, switches, cabling, reuse/removal, model identification.
7. **Environment and hazards** - weather, dust, vibration, heat, tampering, privacy-sensitive areas.
8. **Photos and sketch** - position photos, wide shots, cable routes, floor plan/sketch.
9. **Notes and voice** - free notes, voice memo, optional transcript (only if a verified service exists).
10. **Review** - completeness, unknowns, assumptions, customer confirmation.

### 8.3 Camera position row

- Photo thumbnail.
- Location/zone.
- Purpose.
- Mounting height and target distance.
- Power and network needs.
- Status: complete / missing / unknown.
- Quick actions: edit, duplicate, remove (with undo).

### 8.4 Floor plan and sketch

- Upload an image or take a photo of a plan.
- Optional scale calibration by known distance; if uncalibrated, show "Not to scale".
- Drag camera markers; show approximate cone after design.
- Support pinch zoom and pan; large touch handles.
- Offline edits stored locally.
- A simple sketch mode is a v1.1 enhancement; MVP accepts an annotated photo/plan.

### 8.5 Field behavior

- Large numeric keypad for heights/distances.
- Unit toggle with the last-used unit remembered; canonical metric stored.
- "Unknown" is a first-class action, not an empty field.
- Camera capture requests permission in context; denial offers gallery/file fallback.
- Photos are compressed for upload but retain a local original until sync policy decides.
- Voice notes are stored as audio even if transcription is unavailable.

---

## 9. Design: coverage and sizing

### 9.1 Design workspace

Two linked views:

1. **Coverage** - camera purposes, positions, targets, lens/FOV, pixel density.
2. **System sizing** - storage, bandwidth, PoE, UPS, materials.

A top summary shows cameras designed, pass/marginal/fail/insufficient, total estimated storage, PoE load, and unresolved
assumptions.

### 9.2 Camera design row

- Model (verified or manual).
- Purpose as plain selected text.
- Target distance and mounting height.
- Sensor size, resolution, focal length.
- Calculated HFOV/VFOV and coverage width.
- Pixel density and standard result.
- Assumptions and "Why this result?" disclosure.
- Actions: edit, duplicate, compare lens, remove.

### 9.3 Result presentation

| State             | Presentation                                                        | Meaning                                          |
| ----------------- | ------------------------------------------------------------------- | ------------------------------------------------ |
| Pass              | "Pass" plus "Meets {purpose}" as plain text with a 6 px neutral dot | Meets selected threshold with stated assumptions |
| Marginal          | "Marginal" plus "Close to threshold"; review recommended            | Within a configurable tolerance                  |
| Fail              | "Fail" plus "Below threshold"; explain what would change it         | Does not meet selected purpose                   |
| Insufficient data | "Insufficient data" plus "Needs sensor, lens, or target"            | Cannot calculate honestly                        |
| Exception         | "Exception" plus "Accepted by {role}" and the reason                | Authorized acceptance of a limitation            |

Never use color alone. Every state has words; no colored result boxes, chips, or badges.

### 9.4 "Why this result?" sheet

Shows:

- Formula in plain language.
- Inputs and units.
- Selected standard/edition and threshold.
- Distance definition.
- Limitations (lighting, angle, compression, obstruction).
- Link to source/definition.
- A short "What would change this?" suggestion (e.g. shorter distance, different lens).

### 9.5 Coverage canvas

- Floor plan or schematic.
- Camera markers with direction and approximate cone.
- Target points and distance lines.
- Blind-spot shading where calculable.
- Tap a camera to edit; tap a target to see result.
- A list view is always available and is the primary accessible representation.
- The canvas is explicitly labelled "Approximate planning view; not a photographic simulation."

### 9.6 Sizing workspace

A calculator workspace with:

- Input group.
- Formula/assumption disclosure.
- Result with unit.
- "Save to job" and "Use in quote".
- Revision indicator if inputs changed after saving.

Calculator sheets use the numeric keypad, inline validation, and a persistent result summary. Errors are specific:
"Retention must be at least 1 day", not "Invalid input".

### 9.7 Design gate

The Design gate shows:

- Every camera has a purpose and target.
- Every camera has a coverage result or an approved exception.
- Sensor/lens data is verified or marked manual assumption.
- Storage/bandwidth/PoE have a saved snapshot or a documented "not applicable".
- Bill of materials has quantities.
- Open assumptions are visible.

---

## 10. Quote

### 10.1 Quote list

Version, status, total ETB, validity date, customer decision, and last updated. Accepted/issued versions are visually
distinct from drafts.

### 10.2 Quote editor

- **Header:** customer/site, quote number, version, status, issue/valid-until dates.
- **Scope summary:** copied from design but editable with a reason.
- **Line items:** description, source design item, quantity, unit, unit price, line total. Group by equipment, labor,
  services, other.
- **Totals:** subtotal, discount, tax (if configured), grand total. Tax is shown only when the organization has an
  approved rate; otherwise "Tax not configured" rather than zero-as-fact.
- **Terms and assumptions:** editable template with required coverage/limitations language.
- **Internal section:** cost/margin, permission-controlled, excluded from customer PDF.
- **Actions:** save draft, preview, issue, duplicate to new version, record customer decision.

### 10.3 Validation

- Quantity > 0; price >= 0; totals exact.
- ETB only in current release; no hidden currency conversion.
- A line with no description or unit is blocked.
- Issuing requires a valid customer, site, scope, and terms.
- Manual price override/discount requires a reason where enabled.
- Accepted quote is immutable; any change creates a new version.

### 10.4 Customer decision

A sheet captures:

- Accepted / rejected / changes requested.
- Customer contact name and role.
- Date/time.
- Signature or photo evidence where appropriate.
- Note.

The UI says **"Quote accepted - not a payment"** to prevent confusion while payments are deferred. No paid state,
receipt, or subscription activation is implied.

### 10.5 PDF preview

A true preview of the customer document, with language switch. Internal cost is never in this view. A visible "Customer
copy" label and generated report ID reduce mix-ups.

---

## 11. Install

### 11.1 Job pack

Sections:

- Scope and approved quote version.
- Site access and safety notes.
- Camera positions with photos and heights.
- Cable routes and materials.
- Equipment list/pick list.
- IP plan (v1.1).
- Tasks and dependencies.
- Customer constraints.
- Change/deviation log.

### 11.2 Task board

A simple list grouped by area or sequence, not a Kanban board on a phone. Each task shows status, assignee, dependency,
and evidence. Blocked tasks require a reason.

### 11.3 As-built deviation

When a position, model, cable route, or quantity changes:

- Select the design item.
- Record actual value and reason.
- Flag whether coverage or quote impact exists.
- Trigger recompute or a new quote version where required.
- Show the deviation in handover.

### 11.4 Credentials

The app does not display or store NVR/camera passwords. If a future secure credential feature is approved, it must use a
dedicated vault-backed flow, not notes or photos.

---

## 12. Commission

### 12.1 Wizard structure

- Scope summary and required tests.
- Per-camera tests.
- System tests.
- Exceptions and sign-off.
- Report readiness.

A progress indicator shows required tests completed, failures, and exceptions - not a decorative percentage.

### 12.2 Test row

- Test name and purpose.
- Method (what to do).
- Result: Pass / Fail / Not applicable / Waived.
- Measured value + unit where required.
- Evidence attachments.
- Notes.
- Timestamp and actor.

A pass button is disabled until required evidence/measurement is present. The system may allow a technician declaration
for tests that cannot be measured, but it must label the result as declared, not measured.

### 12.3 Fail and retest

- Fail requires a description.
- Remediation can be recorded.
- A retest appends a new result; the original fail remains visible.
- Waiver/exception requires an authorized role and reason.
- The gate summary shows unresolved failures.

### 12.4 Sign-off

- Technician sign-off.
- Reviewer/owner approval if required.
- Customer witness optional.
- Signature canvas and printed name.
- Clear statement of what is being signed and what remains open.

---

## 13. Handover

### 13.1 Handover checklist

- Asset register complete.
- Tests complete or exceptions accepted.
- IP inventory reviewed for sensitive data.
- Customer training/acceptance recorded.
- Report generated in selected language.
- Maintenance plan or decline recorded.
- Credentials handed over outside the app (recorded as an event, no secret value).

### 13.2 Asset register

Each asset row shows type, model, location, serial (masked in list if needed), asset ID, QR action, warranty note, and
status. Bulk actions: print label sheet, export CSV (permission-controlled), add to maintenance plan.

### 13.3 Asset detail

- Identity and location.
- Installed from job/quote version.
- Photos and serial label.
- IP/network role (no credentials).
- Test results.
- Service history.
- QR label preview.
- Warranty/firmware notes.

### 13.4 QR label

- Large QR, human-readable asset ID, site short name, model.
- QR contains an opaque asset URL/ID, never credentials.
- A print sheet supports common label sizes; exact printer support is v1.1.
- A warning explains that labels are not a security control.

### 13.5 Customer acceptance

- Customer name/role.
- Signature or explicit digital confirmation.
- Date/time.
- Language of explanation.
- Optional photo.
- Clear note that acceptance is not payment.

---

## 14. Maintain

### 14.1 Maintenance dashboard

- Due today / this week / overdue.
- Assigned technician.
- Site and asset count.
- Last visit and next action.
- Offline state.

### 14.2 Visit flow

- Check in (time/location optional and consent-based).
- Checklist by asset/system.
- Findings and measurements.
- Photos.
- Fault case creation.
- Recommendations and next visit.
- Customer signature.
- Visit report preview.

### 14.3 Service history

A chronological, filterable list per asset/site. Each entry links to the job, visit, tests, and report. Prior history is
never overwritten by a new visit.

---

## 15. Equipment

### 15.1 Search and scan

- Prominent search with brand/model/alias hints.
- Scan button for QR/barcode; label OCR later where supported.
- Recent and saved equipment.
- Filters in a bottom sheet, with active filters summarized as plain text.

### 15.2 Model detail

- Brand, model, type, image (only with rights).
- Verification state text and last verified date.
- Specifications grouped by category.
- "Unknown / not supplied" rows, not hidden.
- Source list with links and upstream version.
- Compatibility action.
- "Add to job" with quantity/location.
- Report a correction.

### 15.3 Identification result

- Captured image/label crop.
- Extracted fields with confidence and source: QR, OCR, manual.
- Ranked candidates.
- "Confirm match" required when ambiguous.
- Manual entry always available.
- Never auto-select a candidate solely because it is the only fuzzy result.

### 15.4 Compatibility result

Four fixed states with explanation:

1. Documented compatible.
2. Likely compatible - test required.
3. Known limitation.
4. Insufficient data.

Each result shows the evidence and "what to test". No "compatible" claim without documented evidence.

---

## 16. Tools

### 16.1 Tool index

Grouped:

- **Design:** coverage, lens/FOV, placement.
- **System:** storage, bandwidth, PoE, UPS, cable/material.
- **Diagnose:** fault finder (later), RTSP/ONVIF checks (later).
- **Reference:** unit converter, standards notes, glossary.

Each tool row states whether it can be used offline and whether it saves to a job.

### 16.2 Calculator interaction pattern

1. Inputs with units.
2. Assumptions panel (expanded by default on first use).
3. Result block with status and caveat.
4. Save to job / add to quote.
5. "How this was calculated" disclosure.

### 16.3 Fault finder (later)

- Choose symptom.
- Answer structured questions.
- Record measurements.
- See confirmed/probable/next test.
- Safety and scope reminder.
- Create fault case/report.

No free-text AI answer is shown as a diagnosis.

---

## 17. Profile, organization, and settings

### 17.1 More

- Profile and contact details.
- Organization: name, logo, address, report header, timezone, language default.
- Team: members, roles, seats, invitations (v1.1 full).
- Access: entitlement status, seats, device list. **No purchase button in current phase.**
- Language: Amharic/English, immediate preview.
- Offline and storage: cache size, pending uploads, clear cache, unsynced warning.
- Devices and sessions: current device, last seen, revoke.
- Reports: generated documents and share controls.
- Help: FAQ, contact support, diagnostic info.
- Privacy: notice, data export/delete request path (policy permitting).
- About: version, build, environment, legal links.

### 17.2 Access status without payments

When payments are deferred, the access screen may show:

- Plan/entitlement status from an admin-provisioned pilot entitlement.
- Seats used/available.
- Expiry if one exists.
- "Contact your administrator" for changes.
- No price, checkout, receipt upload, or fake purchase state.

---

## 18. Admin experience

### 18.1 Navigation

- Overview
- Organizations
- Users
- Devices and sessions
- Equipment data
- Import runs
- Corrections
- Releases
- Announcements
- Audit log
- Settings
- **Payments: absent in current phase**

### 18.2 Admin layout

- Persistent left navigation on desktop; collapsible on tablet.
- Top bar with global search, environment label, support menu, account.
- Page header with title, description, primary action.
- Table/list with saved filters, column controls, pagination, and export where authorized.
- Detail drawers/panels instead of excessive page navigation.
- Destructive actions use a confirmation dialog with typed consequence and reason.
- Empty states explain how data arrives.

### 18.3 Key admin flows

**Catalogue quality**

1. View import run and validation summary.
2. Filter rejected/warning records.
3. Inspect field-level provenance and diff.
4. Approve, correct, or quarantine.
5. Publish a version with a change log.

**Release management**

1. Create release metadata: platform, version, build, minimum version, notes, checksum, URL.
2. Validate required fields and signing/checksum record.
3. Publish or schedule.
4. Audit the change.
5. Roll back metadata if a release is withdrawn (artifact retention policy applies).

**User support**

1. Search user/organization.
2. View status, memberships, devices, sessions, and support notes.
3. Perform only permitted actions.
4. Require reason and MFA step-up for sensitive changes.
5. Record audit event.

### 18.4 Admin accessibility

- Full keyboard navigation and visible focus.
- Semantic headings, tables, labels, and error summaries.
- Color contrast and non-color status cues.
- Responsive until tablet width; data tables can scroll horizontally but primary actions remain reachable.
- No hover-only controls.

---

## 19. Design system

### 19.1 Authority

The binding visual contract is [DESIGN.md](../../DESIGN.md). The binding screen-execution contract is
[ui-execution-spec.md](ui-execution-spec.md). This section records product intent only; if any detail conflicts, those
two documents win.

No UI code starts until the token file with accent B (`#1F5C8B` / `#7FB3D9`) passes the contrast gate.

### 19.2 System summary

- **Color:** pure-neutral surfaces, one accent, token-only values. No raw hex, default palette colors, brand tint, or
  alpha on the accent.
- **Type:** Inter for Latin and Noto Sans Ethiopic for Amharic. Two families only; tabular numerals for every figure;
  technical identifiers stay exact.
- **Space and shape:** 4/8 px spacing, radii 6/10/16, two shadow levels, 1 px borders preferred over shadow.
- **Status:** plain text plus an optional 6-8 px dot. No pills, badges, chips, tags, colored boxes, or colored side
  stripes.
- **Cards:** only for separable objects such as a job, customer, file, person, or asset. No feature cards, step cards,
  stat-card walls, or nested cards.
- **Signature:** a hairline survey tick rule beside stage labels and reference numbers.
- **Motion:** 150 ms press/hover, 220 ms menus, 400 ms single entrance; transform/opacity only; reduced motion honored.

### 19.3 Brand status

Product name, logo, and domain remain **OPEN** (`OD-001`). The accent is decided: **B. Instrument blue**, `#1F5C8B`
light and `#7FB3D9` dark (D-016). The withdrawn teal `#0F5C5A` must not be used. Values and measured contrast are in
`DESIGN.md` §1.2.

### 19.4 Components

The component inventory, state matrix, tables, forms, sheets, and navigation rules are defined in
`ui-execution-spec.md`. Components use semantic tokens, not palette names. A calculated value always exposes its
assumptions; a status always has words.

### 19.5 Removed patterns

The permanently banned patterns are listed in `DESIGN.md` §7. The important ones for this blueprint: the old teal brand,
pale brand boxes, pills/badges/chips, gradients/glows, colored side stripes, card-in-card, three identical stat cards,
greeting headlines, green/amber/red status boxes, emoji, and `100vh` layouts.

---

## 20. Bilingual UX and typography

### 20.1 Layout behavior

- Amharic and English are LTR. Do not set RTL.
- Allow 30-40% additional label width; avoid fixed-width buttons with text.
- Use wrapping and multi-line buttons rather than truncating critical actions.
- Keep numbers, units, model names, and IP addresses in a stable inline flow.
- For mixed Amharic/English strings, test the actual font fallback on both platforms.
- Do not insert manual line breaks for one language; let the layout wrap.

### 20.2 Formatting

| Data          | Rule                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Date          | Localized medium date; store UTC; show timezone where ambiguity matters                                                      |
| Time          | Localized 24-hour or locale-appropriate; test with users                                                                     |
| Number        | Locale grouping; tabular numerals in tables                                                                                  |
| Currency      | `ETB` plus localized label where approved; two decimal places for money display unless the organization configures otherwise |
| Units         | Metric canonical; display `m`, `mm`, `m²`, `GB`, `Mbps`, `W`, `Ah`                                                           |
| Technical IDs | Never translate or alter case; use selectable text                                                                           |
| Phone         | Preserve country code; format for display only                                                                               |
| Percent       | Localized symbol/space; test Amharic rendering                                                                               |

### 20.3 Content rules

- Write short, direct English first; translate for meaning, not word-for-word.
- Use the English technical term in parentheses when the Amharic term may be ambiguous.
- Explain acronyms on first use in help, not in every label.
- Errors say what happened, what was preserved, and what to do.
- Avoid idioms, humor, and culture-specific metaphors.
- Never machine-translate safety, legal, payment, or medical-adjacent text without review.
- Keep model names and commands in a monospace or clearly distinguished style.

### 20.4 Translation keys

Use namespaced, typed keys, for example:

```
jobs.stage.survey.title
jobs.stage.survey.gate.missingCameraPurpose
survey.power.unknown
design.coverage.result.insufficientData
quote.status.acceptedNotPaid
sync.state.conflict
common.action.retry
```

No string concatenation for sentences with variables. Use ICU-style interpolation/plurals where supported and test
Amharic plurals explicitly.

### 20.5 Font and PDF checks

- Bundle fonts with verified licences.
- Test Ethiopic glyphs: አማርኛ, ግዕዝ, numbers, punctuation, mixed Latin.
- Verify line height and baseline in buttons, labels, tables, and PDFs.
- Embed fonts in PDFs; test on a device with no developer fonts installed.
- Check for tofu boxes, clipped ascenders/descenders, and overlapping text at 200% scale.

---

## 21. Accessibility and field usability

### 21.1 Standards

- Target WCAG 2.2 AA for web/admin and applicable mobile guidance.
- Follow platform accessibility APIs: labels, traits, roles, states, hints.
- Respect reduced motion and large text.

### 21.2 Requirements

- All actions reachable by screen reader and keyboard (admin).
- Visible focus states.
- Form errors associated with fields and summarized at the top.
- Minimum 48 dp targets; 8 dp spacing between adjacent targets.
- Contrast verified for all text/icon states.
- No color-only meaning.
- Charts/coverage views have list/text equivalents.
- Video/audio guidance has captions/transcripts when added.
- Signature and camera flows have non-gesture alternatives where possible.

### 21.3 Field-specific checks

- One-handed reach for primary actions.
- Glove test on physical device.
- Bright sunlight test.
- Dark environment test.
- Interrupted-by-call test: return to the same step with data intact.
- Low battery/storage test: warn before capture if storage is critically low.

---

## 22. Offline, sync, and conflict UX

### 22.1 Status model

| State      | Copy pattern                     | Action                |
| ---------- | -------------------------------- | --------------------- |
| Local only | "Saved on this device"           | "Sync when connected" |
| Pending    | "Waiting to sync"                | "Retry now"           |
| Syncing    | "Syncing 3 of 7"                 | Progress, cancel-safe |
| Synced     | "Synced just now"                | Details               |
| Failed     | "Couldn't sync - [reason]"       | Retry, review         |
| Conflict   | "This changed on another device" | Compare and resolve   |

### 22.2 Global sync panel

- Pending operation count.
- Pending uploads with sizes.
- Last successful sync.
- Storage used.
- Failed/conflicted items.
- "Sync now" when connected.

### 22.3 Conflict resolver

A side-by-side or stacked comparison:

- Local version vs server version.
- Field-level differences.
- Who changed what and when.
- Allowed resolution: keep mine, keep server, merge fields (where supported), create a new version, or ask a reviewer.
- Money, approvals, stage gates, and signatures are never resolved by blind overwrite.
- Evidence records are append-only; the conflict UI explains that both remain.

### 22.4 Offline boundaries

- Survey, design, calculators, quote drafts, install tasks, commissioning drafts, notes, photos, and signatures are
  editable offline.
- Catalogue search works on a downloaded subset; full search requires connectivity.
- Admin is online-only.
- Entitlement is cached for a bounded period; the UI shows when verification is stale.
- A blocked/expired entitlement does not delete local evidence; it prevents protected actions after policy limits.

### 22.5 Copy examples

- "You're offline. Everything is saved on this device."
- "3 photos are waiting to upload. They'll upload when you're back online."
- "This quote was changed by Meron on another device. Choose which version to keep."
- "Sync paused to protect unsynced work. Free up storage or connect to Wi-Fi."

---

## 23. Reports and documents

### 23.1 Report set

| Report                   | Audience          | Content                                                                   |
| ------------------------ | ----------------- | ------------------------------------------------------------------------- |
| Survey summary           | Internal/customer | Site, scope, positions, constraints, unknowns, photos                     |
| Quote                    | Customer          | Scope, line items, totals, assumptions, exclusions, validity, acceptance  |
| Installation pack        | Installer         | Scope, positions, materials, cable, tasks, safety, IP plan                |
| Commissioning record     | Internal/customer | Tests, measurements, evidence, failures, exceptions, sign-off             |
| Handover report          | Customer          | System summary, assets, coverage, tests, limitations, support, acceptance |
| Maintenance visit report | Customer/internal | Checks, findings, measurements, recommendations, next visit               |
| Fault report             | Internal/customer | Symptom, tests, probable cause, action, evidence                          |

### 23.2 Report design

- Cover with organization identity, customer/site, report type, job reference, version, date, language.
- Executive summary for customer reports.
- Clear evidence labels: measured, declared, imported, unknown, exception.
- Page numbers, report ID, generated timestamp, and author.
- Technical identifiers unchanged.
- Internal cost/margin and credentials excluded.
- Embedded Ethiopic font; selectable text; bookmarks for major sections.
- A limitations section is mandatory for coverage, compatibility, and estimates.
- Signature/acceptance block is clear that acceptance is not payment.
- Share/download uses authorized, expiring access.

### 23.3 PDF accessibility

- Reading order and tagged structure where the PDF library supports it.
- Sufficient contrast and font size.
- Alternative text for meaningful images where feasible.
- Do not rely on color alone for test status.
- Test with a screen reader and text extraction.

---

## 24. Content design

### 24.1 Voice

- Calm, precise, respectful.
- Short sentences in the field.
- No blame: "The camera did not respond", not "You entered the wrong IP."
- No hype: "Estimate", "Likely", "Unknown", "Needs review".
- No false reassurance: never "Guaranteed compatible" or "100% coverage".

### 24.2 Standard messages

| Situation         | English                                               | Amharic draft (review required)   |
| ----------------- | ----------------------------------------------------- | --------------------------------- |
| Saved locally     | Saved on this device                                  | በዚህ መሣሪያ ላይ ተቀምጧል                 |
| Offline           | You're offline. Your work is saved.                   | ከመስመር ውጭ ነዎት። ሥራዎ ተቀምጧል።          |
| Sync pending      | Waiting to sync                                       | ለማመሳሰል በመጠበቅ ላይ                   |
| Conflict          | This changed on another device                        | ይህ በሌላ መሣሪያ ላይ ተለውጧል              |
| Unknown           | Unknown                                               | አይታወቅም                            |
| Estimate          | Estimate - verify on site                             | ግምት - በቦታው ያረጋግጡ                  |
| Exception         | Accepted limitation                                   | ተቀባይነት ያገኘ ገደብ                    |
| Quote accepted    | Quote accepted - not a payment                        | ዋጋው ተቀባይነት አግኝቷል - ክፍያ አይደለም      |
| Permission denied | Camera access is off. You can attach a photo instead. | የካሜራ ፈቃድ ጠፍቷል። በምትኩ ፎቶ ማያያዝ ይችላሉ። |

These drafts require fluent technical review. They are not production translations.

### 24.3 Help content

Contextual help should answer:

- What is this field for?
- What happens if I don't know?
- What is the difference between measured and declared?
- Why did this coverage result fail?
- What data will be in the customer report?
- How does offline sync work?
- What should I do when a device is not discovered?

Help is localized and versioned with the app.

---

## 25. Prototyping and validation plan

### 25.1 Artifacts

1. Low-fidelity flow map for the hero job.
2. High-fidelity screens for Android phone and iPhone PWA width.
3. Interactive prototype for survey -> design -> quote.
4. Admin prototype for catalogue QA and audit.
5. PDF mockups in both languages.

No production code should depend on an unvalidated high-fidelity visual.

### 25.2 Usability tests

Recruit 5-8 technicians matching the beachhead, including at least three Amharic-first users. Test on their own phones
where possible.

Tasks:

1. Create a job and complete a survey offline.
2. Design a camera for "recognize" at 15 m and explain the result.
3. Change a lens and see the effect.
4. Build and issue a quote.
5. Record a failed commissioning test and retest.
6. Complete handover and find an asset by QR.
7. Resolve an offline conflict.
8. Find the same information in English and Amharic.

Measure:

- Task completion and time.
- Errors and hesitation points.
- Whether users notice unknown/estimate/exception states.
- Comprehension of coverage and compatibility results.
- Trust and perceived professionalism.
- Font/truncation issues.

### 25.3 Field constraints

- Test outdoors at midday.
- Test with gloves.
- Test on a low-end supported Android device.
- Test with a poor connection and airplane mode.
- Test on an iPhone with the PWA installed.
- Test 200% text scale.
- Test phone calls interrupting capture.

### 25.4 Design QA gate

- Every requirement has a screen/component or an explicit non-UI path.
- Every destructive action has confirmation/undo.
- Every list has loading, empty, error, offline, and populated states.
- Every form has validation and autosave.
- Every status has text, icon, and accessible label.
- Every bilingual screen passes truncation and font checks.
- Every report passes PDF font and privacy checks.
- No placeholder "lorem ipsum" or invented data remains.

---

## 26. Screen acceptance checklist

| Area          | Acceptance                                                                         |
| ------------- | ---------------------------------------------------------------------------------- |
| Onboarding    | Language switch immediate; device registration failure recoverable; no payment CTA |
| Today         | Next action accurate; offline state visible; cached work accessible                |
| Job list      | Search/filter accurate; sync state visible; empty/error states                     |
| Job detail    | Stage rail accurate; gate blockers explained; timeline readable                    |
| Survey        | Offline autosave; unknown supported; photo/voice; completeness                     |
| Coverage      | Formula/assumptions visible; pass/marginal/fail/insufficient; standard label       |
| Sizing        | Units and validation correct; save/revision; caveat                                |
| Quote         | Exact ETB totals; versioning; internal fields hidden from PDF; "not a payment"     |
| Install       | Approved version visible; tasks; deviations; no credentials                        |
| Commission    | Measured values; fail/retest; exceptions; gate                                     |
| Handover      | Asset creation idempotent; QR safe; bilingual PDF; acceptance                      |
| Maintenance   | Due/overdue; history append-only; reminders honest                                 |
| Equipment     | Source/verification visible; unknown rows; four compatibility states               |
| Offline       | Local/pending/synced/failed/conflict states; no silent loss                        |
| Admin         | RBAC; audit; accessible tables; no payment module                                  |
| Accessibility | Targets, contrast, focus, screen reader, dynamic text                              |
| Bilingual     | Full string coverage; Ethiopic rendering; no RTL; technical IDs intact             |

---

## 27. Open design decisions

| ID     | Decision                                            | Status   | Consequence                                  |
| ------ | --------------------------------------------------- | -------- | -------------------------------------------- |
| DD-001 | Final brand name, logo, palette, typography, domain | OPEN     | Tokens are provisional                       |
| DD-002 | Light-only vs light + dark in MVP                   | OPEN     | Night field use and battery                  |
| DD-003 | Exact mobile navigation labels in Amharic           | OPEN     | Needs technical reviewer and user test       |
| DD-004 | PWA capability boundary and offline behavior on iOS | BLOCKED  | Test on real devices; browser limits         |
| DD-005 | Voice note transcription provider and consent       | DEFERRED | Voice notes remain audio-only until approved |
| DD-006 | Floor-plan calibration method and sketch tool       | OPEN     | Affects coverage canvas accuracy             |
| DD-007 | Report template variants by customer type           | OPEN     | MVP uses one professional template           |
| DD-008 | QR label sizes/print workflow                       | OPEN     | MVP may use shareable label sheet            |
| DD-009 | Commissioning test set and thresholds               | OPEN     | Needs field validation                       |
| DD-010 | Signature legal acceptability per customer          | BLOCKED  | Legal review, not a design assumption        |
| DD-011 | Translation reviewer and glossary                   | BLOCKED  | Production copy cannot ship unreviewed       |
| DD-012 | Accessibility conformance target for PDF            | OPEN     | Tagged PDF library constraints               |

---

## 28. Design decision records to create

- UI framework and design-token implementation.
- Font licensing and fallback strategy.
- Offline/conflict interaction pattern.
- Coverage visualization and standard labelling.
- Quote/report document architecture.
- Accessibility conformance and test method.
- PWA capability and limitation policy.
- Admin information architecture and RBAC UX.

**Design status:** Blueprint for review. No screen is implemented. Validate with technicians before visual lock.
