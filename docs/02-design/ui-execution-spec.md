# UI Execution Specification

**Product:** CCTV Technician Assistant (working title)  
**Status:** Execution contract for the first build; no UI exists yet.  
**Date:** 2026-12-07  
**Precedence:** `DESIGN.md` → this document → `docs/02-design/app-design.md`. Where the older design blueprint uses
banned patterns (badges, chips, tinted boxes, greeting headlines), this document replaces them.

---

## 1. Purpose

Translate the product design blueprint into buildable UI rules that:

- follow the token-only, pure-neutral system in `DESIGN.md`;
- keep the technician's job file, stage, and next action visible;
- work offline and bilingually from the first screen;
- avoid dashboard decoration that slows field work;
- define states before components;
- make admin, mobile, and PWA share one language without pretending they have equal capability.

**No UI code is authorized until the token file with accent B (`#1F5C8B` / `#7FB3D9`) passes contrast.**

---

## 2. Global shell

### 2.1 Mobile (Android first)

```
┌─────────────────────────────────────┐
│ Safe area                           │
│ Header: organization · job ref · sync│  ← 56 dp, quiet
├─────────────────────────────────────┤
│ Screen content (scroll)             │
│                                     │
│                                     │
├─────────────────────────────────────┤
│ Bottom tabs: Today Jobs Equipment   │  ← 64 dp + safe area
│              Tools More             │
└─────────────────────────────────────┘
```

- Header: organization name (or screen title), current job reference when inside a job, sync status text + dot, overflow
  menu. No greeting.
- Bottom tabs: 5 items maximum; icon 20 px, label 11–12 px; active = `--selected` background or `--brand` icon +
  `--text-1` label; no pills.
- Primary action: one per screen, in the lower thumb zone on mobile. Secondary actions are text buttons or an overflow
  menu.
- Content width: full width minus 16 px gutters; forms max 640 px on tablet.
- Safe areas and keyboard avoidance are mandatory.
- Offline banner: a full-width `--surface-2` strip with 1 px `--border-subtle`, plain text, and a `Sync now` action. It
  is not a floating toast.

### 2.2 Admin web

```
┌──────────────┬──────────────────────────────────────┐
│ Sidebar      │ Page header: title · environment      │
│ 240–280 px   │ filters/actions                       │
│              ├──────────────────────────────────────┤
│ nav rows     │ Content: table/form/detail            │
│              │ max ~1440–1600 px                     │
└──────────────┴──────────────────────────────────────┘
```

- Sidebar: logo/product name, section groups, one primary action at most. Rows 32–36 px; 44 px hit area on touch.
- Page header: title, environment label (`Pilot`, `Local`, `Production`), one primary action.
- Tables: server-side pagination, sticky header, row actions in an overflow menu; no card grid as the default.
- Forms: max 720–800 px; labels above fields; inline errors; sticky save bar only when needed.
- Destructive actions: confirmation with reason, never the default focused action.

### 2.3 PWA companion

- Same tokens and type; narrow scope.
- Header shows `Companion` and the capability notice when an action is unavailable.
- No fake native controls. A disabled action explains what to use instead.
- Bottom navigation may be reduced to `Jobs`, `Assets`, `Maintenance`, `More`.
- Offline: cached job/handover read; queued maintenance updates; explicit pending/synced states.

---

## 3. Component language

### 3.1 Page header

- Title in `--text-1`, 28–36 px, weight 500.
- Optional one-line context (`Customer · Site · Stage`), 13–14 px, `--text-2`.
- Right side: sync status text, overflow menu. No badge.
- Signature tick rule: 1 px `--border-subtle` rule with a 6 px `--brand` tick at the left, below the header.

### 3.2 Stage rail

- Horizontal scroll on phone; all stages visible on tablet.
- Each stage: label, small state text (`Complete`, `Current`, `Locked`), optional lock icon with reason.
- Current state: `--text-1` + `--brand` dot; completed: `--text-3` + check; locked: `--text-2` + lock.
- No colored pills, no progress gradient, no confetti.
- Tapping a locked stage opens a sheet explaining the missing gate, not a dead end.

### 3.3 Job row

A job is a separable object, so a card is allowed. One card = one job, never nested.

- Line 1: job reference + customer/site (job reference tabular).
- Line 2: current stage + next action or blocker.
- Line 3: assignee, last activity, sync state.
- Risk flags as plain text (`Missing survey`, `Test failed`, `Quote expired`), not colored chips.
- Whole row tappable; overflow for secondary actions.
- No equal 3-card grid of jobs. Use a vertical list; on tablet, a two-column list is acceptable if rows remain
  scannable.

### 3.4 Evidence row

- Type icon (camera, measurement, signature, file) 20 px, `--text-2`.
- Title + value + unit; method/source on the second line.
- State text (`Measured`, `Declared`, `Imported`, `Unknown`).
- Attachment thumbnail only when it helps recognition; no decorative image.
- Actions: open, replace (if allowed), remove with undo. Evidence is append-only where required.

### 3.5 Result row (coverage, sizing, test)

- Label, big figure, unit, result state text.
- "Why this result?" text button opens a sheet with formula/inputs/assumptions.
- Pass/marginal/fail/insufficient: plain text + 6 px dot; no colored box.
- One main result per section; supporting figures in a hairline table below, not a wall of equal cards.

### 3.6 Forms

- Label above field; optional help text; error below field in `--danger` text.
- Inputs 48 dp high; numeric fields show unit inside the field or beside it.
- Unit toggle remembers the last choice; canonical metric stored.
- Unknown is a first-class action (`Mark unknown`), not an empty field.
- Autosave indicator: `Saved on device` / `Synced`; no fake spinner.
- Long forms group into sections with a sticky section navigator on tablet; on phone, a section list with completion
  counts.
- No disabled submit without a visible reason.

### 3.7 Sheets and dialogs

- Bottom sheet on mobile, centered dialog on web; max height with internal scroll.
- Title, one-sentence explanation, content, one primary action, one secondary text action.
- Dismiss only when safe; unsaved changes prompt.
- Scrim `--scrim`; no glass blur.
- Menu/popover: 220 ms, transform/opacity, portaled, viewport-flipping.

### 3.8 Tables

- Header `--text-3`, 12 px, sentence case (not uppercase).
- Rows 44–48 px; tabular numerals; right-align numbers; one number format per table.
- Row hover `--surface-1`; selected `--selected`.
- Empty state inside the table area, not a toast.
- Mobile: convert to stacked rows with labels; never horizontal-scroll a critical form.

### 3.9 Status text + dot

```
● Synced
● Waiting to sync
● Needs attention
```

- Dot 6–8 px; text `--text-1`/`--text-2`; no background, border, or radius.
- Color is never the only signal; the words carry the state.
- Use `--brand` for active/syncing, `--warning` for pending, `--danger` for failed/conflict, `--text-3` for neutral.

---

## 4. Screen execution

### 4.1 Onboarding

- Language selection: two large rows (Amharic / English), device locale suggested, not forced.
- Value orientation: three short sections, skippable; no carousel with dots, no illustrations that imply fake
  screenshots.
- Sign in/create account: email/password; phone is contact data.
- Organization: name, country (Ethiopia default), timezone.
- Device registration: explain what is stored, show device name, retry on failure; no fake success.
- Permissions: request camera/notifications/files in context; denial explains the specific limitation.
- First job: create job, open sample job, or import customer. Sample data labelled `Sample`.

### 4.2 Today

- Header: organization + date; no greeting.
- Next action: the single most important job action, with stage and blocker. One primary CTA.
- My work: vertical job rows grouped by `Needs action`, `In progress`, `Awaiting review`.
- Due/overdue maintenance: only if enabled; otherwise omit the section entirely.
- Offline queue: pending count, size, `Sync now`; failed items listed, not hidden.
- Announcements: plain rows; dismissible; no badge.

### 4.3 Jobs

- Search field + filter row (stage, assignee, sync state, job type).
- Job list: vertical rows; sort by last activity by default; saved filters are v1.1.
- Empty state: `No jobs yet` + `Create job` + `Open sample job`.
- Search covers reference, customer, site, model; results show why they matched.

### 4.4 Job detail

- Header: job reference, customer/site, stage, sync.
- Stage rail.
- Overview: next action, gate checklist summary, contacts/access notes, system summary (camera count, purposes, storage
  estimate, quote state, open exceptions), recent activity, pending uploads.
- Section navigation: Overview, Survey, Design, Quote, Install, Commission, Handover, Maintain, Files, Activity.
- Completed evidence remains accessible after stage changes.
- No dashboard card wall; use a vertical section list with hairline separators.

### 4.5 Survey

- Shell: completeness summary (required/recommended/unknown), section list, autosave state, template version.
- Sections: goals, site/access, areas/positions, power, network, existing equipment, environment/hazards, photos/sketch,
  notes/voice, review.
- Camera position row: photo thumbnail, zone, purpose, mounting height, target distance, power/network needs, state.
- Floor plan: upload/photo; optional scale calibration; if uncalibrated, show `Not to scale`; camera markers with
  approximate cones after design.
- Field behavior: large numeric keypad, unit toggle, unknown action, camera permission in context, compressed upload
  with local original.
- No mandatory floor plan; the survey must work without one.

### 4.6 Design: coverage and sizing

- Two linked views: Coverage and System sizing.
- Summary: cameras designed, pass/marginal/fail/insufficient counts, storage estimate, PoE load, unresolved assumptions.
  Use one summary line or a compact table, not four equal cards.
- Camera design row: model, purpose, target distance, mounting height, sensor, resolution, focal length, HFOV/VFOV,
  coverage width, px/m, result, assumptions, `Why this result?`.
- Result states: plain text + dot; no colored boxes.
- Coverage canvas: plan/sketch with approximate cones; list/text equivalent for accessibility; no photorealistic claim.
- Sizing: storage, bandwidth, PoE, UPS, cable/material, lens/FOV; every result shows formula, inputs, assumptions, and
  `Estimate`.
- Gate: design cannot be marked complete with unresolved required inputs; exceptions require reason and role.

### 4.7 Quote

- Quote list: version, status, total, issued date, decision; vertical rows.
- Editor: line items (description, quantity, unit, unit price, total), sections, tax state, terms, notes; totals
  recalculated server-side.
- Validation: missing price, zero quantity, tax not configured, expired validity; inline summary.
- Customer decision: accepted/declined/negotiation with timestamp, actor, and evidence; no payment status.
- PDF preview: language selector, template version, immutable issued version; no internal cost.
- No purchase CTA, price plan, trial, or payment claim.

### 4.8 Install

- Job pack: scope, layout, cable schedule, task board, deviations.
- Task board: columns/list with status; mobile uses a vertical grouped list, not a kanban card wall.
- As-built deviation: what changed, why, evidence, effect on quote/design; requires review.
- Credentials: no camera/NVR credential storage in MVP; handover note explains what is managed outside the app.
- Offline: tasks and deviations queue; conflicts shown explicitly.

### 4.9 Commission

- Wizard: test groups, progress, required/optional, evidence.
- Test card: test name, method, expected, measured value, unit, result, evidence, notes.
- Fail/retest: append-only; both results preserved; exception requires reason/role.
- Sign-off: role, timestamp, summary, exceptions; no fake success.
- Gate: handover blocked until required tests pass or an authorized exception exists.

### 4.10 Handover

- Checklist: assets, labels, documentation, training, acceptance, maintenance start.
- Asset register: asset ID, model, serial, location, QR token, state; table/list, not cards.
- Asset detail: provenance, photos, install date, warranty (if known), maintenance history.
- QR label: printable sheet; size options; no secrets in the QR; test scan on real devices.
- Customer acceptance: name, signature, date, language, evidence; signature is an acceptance record, not a payment.
- Handover report: PDF, language, version, hash; private signed download.

### 4.11 Maintain

- Dashboard: due/overdue visits, upcoming, recent; use a compact table and one main figure, not stat cards.
- Visit flow: findings, work done, parts, next visit, customer signature.
- Service history: chronological rows; append-only; no overwriting prior visits.

### 4.12 Equipment

- Search: query + filters (brand, type, resolution, environment, PoE, status); results vertical rows with match reason,
  verification state, missing fields.
- Model detail: identity, specs (with source/date/state), sources, compatibility state, add to job/quote.
- Scan: QR/barcode first; OCR candidates require confirmation; manual fallback.
- Compare: table with selected models; missing values shown as `Not supplied`, never guessed.
- No "verified" claim unless a reviewer recorded it.

### 4.13 Tools

- Tool index: list of calculators/helpers with one-line purpose; no icon grid.
- Calculator: inputs, formula disclosure, result, assumptions, save to job.
- Fault finder (later): decision tree with evidence and safe-stop conditions; no AI claim.

### 4.14 More / organization / settings

- Organization, team, access status (no purchase), language, devices/sessions, offline/storage, reports, help, privacy,
  about/version.
- Access status: plan/seat/feature state in plain text; no price, trial, or checkout.
- Language switch applies immediately; technical identifiers unchanged.
- Device list: name, platform, app version, last seen, revoke; no fake attestation.

### 4.15 Admin

- Separate app; never shipped in the mobile bundle.
- Navigation: Organizations, Users, Devices, Equipment, Imports/Corrections, Releases, Announcements, Audit, Flags.
- No payment screens.
- Tables with server-side pagination/filtering; import diff viewer; correction queue.
- Support access: no default browse; if added, scoped, reasoned, audited.
- Environment label visible; destructive actions require confirmation/reason.

### 4.16 PWA companion

- Jobs list/detail, handover view, asset lookup, maintenance update.
- Capability notice when camera/QR/background sync is unavailable.
- Offline cached read; queued maintenance updates; explicit sync state.
- No native parity claim in copy or UI.

---

## 5. Bilingual execution

- Amharic and English are LTR. Never set RTL.
- Allow 30–40% extra label width; wrap buttons rather than truncate critical actions.
- Keep model names, IPs, serials, units, and commands exact; use tabular numerals.
- Test mixed strings: `ካሜራ IP 192.168.1.10`, `4 MP · 4 mm`, `ETB 12,500.00`.
- Use ICU-style interpolation/plurals; no sentence concatenation.
- Amharic line height +2–4 px; test at 100% and 200% text scale.
- Every screen, error, empty state, notification, and PDF has `am` and `en` resources.
- Amharic production copy requires a fluent technical reviewer; draft copy is labelled `Draft`.

---

## 6. Accessibility and field usability

- WCAG 2.2 AA target for web/admin; platform accessibility APIs for mobile.
- Real buttons/links; visible labels; errors associated with fields; focus visible.
- 48 dp mobile targets; 44 px web; 8 px spacing between adjacent targets.
- No color-only meaning; status has text.
- Charts/coverage have list/text equivalents.
- Keyboard navigation and screen-reader labels for admin.
- Test at 360/768/1024/1440 with no horizontal overflow.
- Field checks: bright sun, dark ceiling, gloves, one hand, interruption, low battery/storage, poor connectivity.
- Reduce motion honored; no looping animation.

---

## 7. State matrix

Every screen must define:

| State             | Requirement                                           |
| ----------------- | ----------------------------------------------------- |
| Loading           | Cached shell or skeleton; no full-screen spinner-only |
| Empty             | Explains what is missing and one action               |
| Error             | What happened, what was preserved, what to do         |
| Offline           | Cached content + local-only/pending state             |
| Permission denied | Specific capability + settings path                   |
| Pending sync      | Per-item state, count, retry                          |
| Conflict          | Side-by-side versions, manual resolution              |
| Success           | Evidence-based confirmation, not confetti             |
| Disabled          | Visible reason, not a dead control                    |

No screen is complete with only the happy path.

---

## 8. Design QA gate

Before a screen is marked complete:

- [ ] `DESIGN.md` Direction and token contract followed.
- [ ] No raw hex/default palette/brand alpha/gradient/pill/badge/side stripe/glass/emoji.
- [ ] One focal action, one primary CTA.
- [ ] No 3+ identical cards; cards only for separable objects.
- [ ] Sentence case, no greeting, no exclamation, no fake proof.
- [ ] `tabular-nums` on figures; one number format.
- [ ] 4/8 px spacing; 48 dp targets; no horizontal overflow at 360.
- [ ] Amharic and English strings complete; long-string test.
- [ ] Loading/empty/error/offline/permission/pending/conflict states.
- [ ] Accessibility labels/focus/contrast.
- [ ] `node scripts/design-scan.mjs` clean.
- [ ] 2-line PROOF printed from the real scan.
- [ ] Screenshots at 360/768/1024/1440 reviewed.

---

## 9. Traceability

| Screen area            | Requirements               | Architecture                        |
| ---------------------- | -------------------------- | ----------------------------------- |
| Onboarding/access      | IDN-001..012               | Auth, organizations, devices        |
| Today/Jobs             | JOB-001..014, TEA-001..008 | Job aggregate, assignments          |
| Survey                 | SRV-001..012               | Survey module                       |
| Design/coverage/sizing | COV-001..012, SIZ-001..013 | Domain calculators, design versions |
| Quote                  | QTE-001..015               | Quotes, money, PDF                  |
| Install                | INS-001..010               | Install tasks/deviations            |
| Commission             | COM-001..011               | Commissioning runs/tests            |
| Handover/assets        | HND-001..011               | Assets, QR, reports                 |
| Maintain               | MNT-001..008               | Maintenance                         |
| Equipment              | EQP-001..014               | Equipment catalogue/import          |
| Offline/bilingual      | OFF-001..013, §7           | SQLite/outbox, localization         |
| Admin                  | ADM-001..012               | Admin modules                       |
| PWA                    | PLT-005..007               | Companion scope                     |

**Status:** Execution contract, not implementation evidence. No screen exists yet.
