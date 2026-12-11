# Design Direction and Token Contract

**Project:** CCTV Device Library (working title)  
**Status:** Direction approved by the owner in conversation; brand accent selected (B. Instrument blue, 2026-12-07).  
**Date:** 2026-12-07, updated 2026-12-11  
**Authority:** This file governs every UI decision. Where `docs/02-design/app-design.md` conflicts with this file, this
file and `docs/02-design/ui-execution-spec.md` win.  
**UI code status:** Offline bilingual device library implemented in `apps/mobile`. Five tabs: Find, Library, Saved, Tools, More. No job workflow, no sync, no credentials. Catalogue: 30,182 cameras, 4,544 recorders, 1,895 network devices from CC0 sources.

---

## Direction

```
Product:   An offline bilingual catalogue that lets a CCTV/network technician identify any device by QR/barcode or brand/model search and see honest specs, wiring guidance, sources, and unknown states.
Character: exact, steady, field-worn
World:     night instruments, survey marks, copper cable, work-light amber
Moments:   the scan-to-spec flow with zero guessing; the wiring plate that matches the cable in hand
Signature: a hairline survey tick rule beside every spec row, with tabular figures and original line drawings only
```

**Template check:** swap in another product's name. A generic catalogue app would not have PoE budget calculators, IPv4 subnet tools, wiring plates for analog/PoE/network, or original device line drawings. The copy, the Moments, and the Signature keep this product specific.

---

## Removed patterns

- Job-file workflow (Today/Jobs/Lead/Stage machine) — removed entirely per pivot decision
- JobProvider, JobService, job SQLite store, job domain types
- Stage chips, gate checklists, lead creation forms
- Sync/outbox infrastructure, credentials storage
- Equipment screen with "locked" placeholder state
- `expo-crypto`, `expo-image-picker`, `expo-notifications`, `expo-secure-store`, `@tanstack/react-query`, `zustand`, `i18next`, `react-i18next`, `react-native-get-random-values`, `url-polyfill`, `netinfo` (job-only deps removed)

---

## 1. Brand status

The working title, logo, and domain remain **OPEN** (`OD-001`). The brand accent was **selected by the owner on
2026-12-07: B. Instrument blue** (`#1F5C8B`, dark variant `#7FB3D9`), recorded as decision D-016. The old blueprint teal
`#0F5C5A` is withdrawn and must not appear in UI code.

The neutral, state, and system tokens are fixed. Brand tokens are now resolved; changing them requires a new owner
decision and an update to ADR-0019.

### 1.1 Accent candidates (selection history)

All candidates were contrast-checked on 2026-12-07 against the token surfaces using WCAG relative luminance. "White
text" means `--on-brand: #ffffff`; "dark text" means `--on-brand: #0a0a0a`.

| Candidate               | Light hex | White text on accent | On `--bg` #ffffff | On `--surface-1` #f7f7f7 | On dark #0a0a0a | Dark-mode variant | On dark bg | Dark text on variant |
| ----------------------- | --------- | -------------------: | ----------------: | -----------------------: | --------------: | ----------------- | ---------: | -------------------: |
| **A. Survey vermilion** | `#B23A2B` |               5.94:1 |            5.94:1 |                   5.55:1 |          3.33:1 | `#F08A7A`         |     8.13:1 |               7.75:1 |
| **B. Instrument blue**  | `#1F5C8B` |               7.09:1 |            7.09:1 |                   6.62:1 |          2.79:1 | `#7FB3D9`         |     8.82:1 |               8.41:1 |
| **C. Copper**           | `#8A4B2A` |               6.73:1 |            6.73:1 |                   6.28:1 |          2.94:1 | `#D99A6C`         |     8.31:1 |               7.90:1 |

**Reading the table:**

- All three pass 4.5:1 for white text on the light accent.
- A passes 3:1 as a light-mode UI fill on dark, but not 4.5:1 as text; B and C need the dark-mode variant for any use on
  dark.
- The dark variants are for dark-mode text/icons/links; they are not light-mode fills.
- A is the most distinctive but sits close to the `--danger` red. It must never be used for errors or destructive
  actions.
- B separates brand from warning/danger and has the strongest light-mode contrast; it is the safest functional choice.
- C is the warmest and most material, but reads brown in some displays and needs the dark override.

**Selection:** **B. Instrument blue.** It was chosen for semantic separation from warning/danger and the strongest
light-mode contrast. A and C remain above as selection history; they are not active alternatives.

### 1.2 Selected accent values

| Token           | Light     | Dark      |
| --------------- | --------- | --------- |
| `--brand`       | `#1F5C8B` | `#7FB3D9` |
| `--brand-hover` | `#17466B` | `#9AC4E4` |
| `--on-brand`    | `#ffffff` | `#0a0a0a` |

Measured at selection (WCAG 2.x relative luminance):

- Light `--brand` on surfaces `#ffffff` / `#f7f7f7` / `#eeeeee` / `#e4e4e4`: **7.09 / 6.62 / 6.11 / 5.58:1**.
- White on light `--brand`: **7.09:1**; white on `--brand-hover`: **9.88:1**.
- Dark `--brand` on surfaces `#0a0a0a` / `#141414` / `#1e1e1e` / `#282828`: **8.82 / 8.20 / 7.42 / 6.57:1**.
- `#0a0a0a` on dark `--brand`: **8.82:1**; on `--brand-hover`: **10.74:1**.
- Neutral minimums across the full surface ramps: `--text-1` 14.85:1 light / 13.52:1 dark; `--text-2` 6.15 / 7.03;
  `--text-3` 4.52 / 4.86; `--border-control` 3.57 / 3.11; `--danger` 4.51 / 5.33; `--warning` 4.93 / 8.83.

The narrow margins (`--text-3` and `--danger` on `#e4e4e4`, `--border-control` on `#282828`) pass the gate but leave
little headroom; do not lighten them further or place them on darker surfaces.

---

## 2. Token contract

The token contract follows the mandatory pure-neutral system. All surfaces are `R=G=B`; no brand tint. All text tokens
pass ≥ 4.5:1 on all four surfaces; `--text-1` passes ≥ 13:1; `--border-control` passes ≥ 3:1.

### 2.1 Neutral light

```css
:root {
  /* Brand: B. Instrument blue, selected 2026-12-07 (D-016). */
  --brand: #1f5c8b;
  --brand-hover: #17466b;
  --on-brand: #ffffff;
  --ring: var(--brand);

  /* Pure neutral surfaces */
  --bg: #ffffff;
  --surface-1: #f7f7f7;
  --surface-2: #eeeeee;
  --surface-3: #e4e4e4;
  --border-subtle: #e4e4e4;
  --border-strong: #c4c4c4;
  --border-control: #767676;

  /* Ink */
  --text-1: #111111;
  --text-2: #525252;
  --text-3: #666666;

  /* State */
  --selected: #ebebeb;
  --danger: #c81e1e;
  --warning: #9a4a00;
  --thumb: #ffffff;
  --scrim: rgba(0, 0, 0, 0.55);

  /* Shape */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --shadow-1: 0 1px 2px rgba(0, 0, 0, 0.08);
  --shadow-2: 0 8px 24px -4px rgba(0, 0, 0, 0.18);

  /* Motion */
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  --dur-1: 150ms;
  --dur-2: 220ms;
  --dur-3: 400ms;
}
```

### 2.2 Neutral dark

```css
[data-theme='dark'] {
  /* Brand dark variant: selected 2026-12-07; verified >= 3:1 on all
     dark surfaces and >= 4.5:1 for --on-brand on --brand. */
  --brand: #7fb3d9;
  --brand-hover: #9ac4e4;
  --on-brand: #0a0a0a;

  --bg: #0a0a0a;
  --surface-1: #141414;
  --surface-2: #1e1e1e;
  --surface-3: #282828;
  --border-subtle: #262626;
  --border-strong: #3d3d3d;
  --border-control: #737373;
  --text-1: #f5f5f5;
  --text-2: #b3b3b3;
  --text-3: #949494;
  --selected: #262626;
  --danger: #f87171;
  --warning: #fbbf24;
}
```

### 2.3 React Native mapping

The mobile app uses a typed token object, not raw hex:

```ts
// packages/design-tokens/src/mobile.ts (to be created at scaffold)
export const color = {
  bg: 'var(--bg)', // or the resolved token value from the shared source
  surface1: 'var(--surface-1)',
  text1: 'var(--text-1)',
  // ...
} as const;
```

The exact RN implementation is decided at scaffold. Rules:

- One shared source for token values; no duplicated hex in mobile, admin, or PWA.
- Components use semantic tokens (`text-2`, `surface-1`), not palette names.
- No opacity/alpha on brand.
- No default Tailwind palette. Map tokens inside `theme.colors`, not `theme.extend.colors`.
- The admin/PWA CSS token file is the source for the web builds; the mobile token module is generated or validated
  against it.

### 2.4 Contrast gate

The selected accent values were verified on 2026-12-07 (see §1.2). Before any UI code, create the token file with those
values and run the project's `scripts/contrast-check.mjs`. Required:

- `--text-1` ≥ 13:1 on all surfaces; `--text-2`, `--text-3`, `--danger`, `--warning` ≥ 4.5:1.
- `--border-control` ≥ 3:1 on all surfaces.
- `--brand` ≥ 3:1 on `--bg`/`--surface-1`; `--on-brand` ≥ 4.5:1 on `--brand`.
- Dark-mode brand variant meets the same rules on dark surfaces.
- Surface channel spread is 0 for the neutral ramp.

No UI build proceeds if a token fails.

---

## 3. Typography

| Role                  | Family                                          | Size / line height / weight                             |
| --------------------- | ----------------------------------------------- | ------------------------------------------------------- |
| Latin UI              | Inter                                           | 12–36 px per scale; 400–600                             |
| Amharic               | Noto Sans Ethiopic                              | Match Latin size; line height +2–4 px; 400–600          |
| Technical identifiers | Inter with `font-variant-numeric: tabular-nums` | Same size as body/meta; no translation, no smart quotes |

- **Max two families:** Inter + Noto Sans Ethiopic. No third display or mono family in product UI. Command/code blocks
  in reports may use the platform monospace, but that is not a UI brand font.
- Weights 400–600 only; no 700–900 headings. Hierarchy comes from size and `--text-1/2/3`.
- Sentence case everywhere. No uppercase tracked labels.
- No negative tracking below 16 px. Display sizes may use −0.02em from 40 px, −0.03em from 56 px.
- `tabular-nums` on every figure; one number format per screen.
- Body text ≥ 16 px on mobile; dense app UI may use 14–15 px for secondary text.
- Amharic line height 1.55–1.65; test mixed Latin/Amharic lines at 100% and 200%.

---

## 4. Spacing, shape, and motion

- Spacing: 4/8 px scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 64). No one-off values.
- Screen gutter: 16 px phone, 24 px tablet/desktop; cards 20–24 px padding.
- Touch targets: 48 dp mobile minimum; 44 px web minimum; 8 px between adjacent targets.
- Radii: `--radius-sm` 6, `--radius-md` 10, `--radius-lg` 16. No 20+ or full-round boxes except avatars/status
  dots/switches.
- Shadows: two levels only. Prefer a 1 px border and surface step.
- Motion: `--ease` only; 150 ms hover/press, 220 ms menus, 400 ms one entrance; transform/opacity only; honor reduced
  motion.
- No gradients, glows, glass cards, parallax, confetti, or looping decoration.

---

## 5. Layout rules

- One focal action and one primary CTA per view.
- Chrome is quiet; the content (coverage result, asset sheet, quote totals) carries the richness.
- Cards only for separable objects: a job, a customer, a file, a person, an asset. Not for features, steps, or stats.
- No card-in-card. No 3+ identical feature/stat cards in a row. Use open hairline rows, a table, or an asymmetric split.
- Stats: label + big figure + change/reference, open on the surface; no sparkline or icon box.
- Mobile: content stacks in reading order; primary actions in the thumb zone; no horizontal overflow at 360 px.
- Web/admin: shell fills `100dvh`; sidebar 240–280 px; content capped around 1440–1600 px; tables may expand.
- Empty states are honest and specific: what is missing, why it matters, one action. No fake sample data unless clearly
  labelled as a sample.

---

## 6. Status and evidence language

No pills, badges, chips, tags, or colored boxes. Use plain text in `--text-1`/`--text-2` with an optional 6–8 px solid
dot.

### 6.1 Sync

| State      | Copy (EN)       | Copy (AM, draft) | Signal          |
| ---------- | --------------- | ---------------- | --------------- |
| Local only | On this device  | በዚህ መሣሪያ ላይ      | `--text-3` dot  |
| Pending    | Waiting to sync | ለማመሳሰል በመጠበቅ     | `--warning` dot |
| Syncing    | Syncing         | በማመሳሰል ላይ        | `--brand` dot   |
| Synced     | Synced          | ተመሳስሏል           | `--text-3` dot  |
| Failed     | Needs attention | ትኩረት ይፈልጋል       | `--danger` dot  |
| Conflict   | Review conflict | ግጭት ይገምግሙ        | `--danger` dot  |

### 6.2 Evidence

| State        | Copy (EN)        | Meaning                                                    |
| ------------ | ---------------- | ---------------------------------------------------------- |
| Measured     | Measured         | Value captured by the technician/tool with unit and method |
| Declared     | Declared         | Customer/technician statement, not independently measured  |
| Imported     | Imported         | From the equipment source; show source and date            |
| Not supplied | Not supplied     | Source did not provide the field                           |
| Unknown      | Unknown          | No value; do not guess                                     |
| Conflict     | Sources disagree | Two sources conflict; show both                            |

Never label an imported or inferred value as "verified" unless a reviewer recorded verification.

### 6.3 Stages

`Complete`, `Current`, `Locked`, `Exception`. Use plain text; a lock icon only when it explains why. No colored stage
badges.

### 6.4 Equipment verification

`Source checked`, `Curator verified`, `Conflicting`, `Deprecated`, `Not supplied`. These are text labels, not badges.

---

## 7. Removed patterns

These are permanently banned from this project. Never reintroduce them.

1. The unapproved teal brand `#0F5C5A` and its `#0A403F` strong variant.
2. Pale/tinted brand boxes, `bg-brand/10`, or any brand-tinted surface.
3. Pills, badges, chips, tags, status chips, eyebrows, kickers, overlines, uppercase tracked labels.
4. Gradients, gradient text, mesh/aurora/orb backgrounds, ambient blur glows.
5. Colored side stripes (`border-l-4`), glass cards, nested cards, icon-in-colored-square.
6. Three or more identical feature/step/stat cards in a row.
7. Greeting headlines ("Welcome back"), exclamation marks, buzzwords, invented proof.
8. Green/amber/red status boxes; status is text + dot only.
9. `transition-all`, hover scale >1.02, bounce/spring/parallax.
10. Emoji as icons or decoration.
11. Raw hex, `rgb()`, `hsl()`, `oklch()`, or default Tailwind palette colors in components.
12. `100vh`/`h-screen` in web layouts; use `100dvh`.
13. "Sync badge", "stage badge", "purpose chip", "status chip", "metric card" as component names.
14. A third font family for "technical" text; use tabular Inter.
15. Dashboard card walls; the coverage result and job rows are the interface, not a grid of boxes.

---

## 8. The Signature

A **hairline survey tick rule**: a 1 px `--border-subtle` horizontal rule with a 6 px vertical tick in `--brand` at the
start, used beside stage labels and reference numbers. It is a quiet orientation mark, not a side stripe, not a progress
bar, and never wraps a card. It appears:

- at the top of a job stage section,
- beside the job reference in the header,
- in report section headers.

It does not appear on every row or every card. One per section.

---

## 9. Content rules

- Titles name the context, not a greeting: `October 2026`, `Job CCT-1042`, `Coverage`.
- Short labels: `Search`, `Save`, `Sync now`; no trailing period on labels/buttons/headlines.
- Errors say what happened, what was preserved, and what to do next.
- No exclamation marks. No "seamless", "cutting-edge", "next-gen", "empower", "AI-powered", "supercharge".
- Every figure states its unit and, where relevant, its reference (`+12% vs last month`, `at 10 m`).
- Unknown is a valid value; never fill it with a plausible guess.
- Amharic and English are written as parallel content, not machine-translated afterthoughts.
- Technical identifiers (model, IP, serial, command) stay exact; no translation or case changes.

---

## 10. UI build gate

Before the first UI screen:

1. Accent selected: B. Instrument blue (`#1F5C8B` / `#7FB3D9`), 2026-12-07. **Done.**
2. Token file is created with the selected values and passes the contrast check. **Done:**
   `packages/ui-tokens/tokens.json`; `pnpm check:contrast` reports `checks=30 failures=0`.
3. `DESIGN.md` Direction is approved by the owner. **Done:** owner approved in conversation, 2026-12-09 (conversation
   record; no signature).
4. `docs/02-design/ui-execution-spec.md` is reviewed. **Partially done:** used for Piece 0; full review remains open.
5. The design scanner and screenshot scripts are added to the repo. **Done:** `scripts/design-scan.mjs`; Piece 0
   screenshots under `docs/evidence/piece-0/`; job-shell screenshots under `docs/evidence/job-shell/`.
6. A real device/browser target is chosen for the first screen. **Partially done:** Chromium at 390 px with the Expo web
   export, including 100%/200% text scale; real Android hardware is still unavailable.

No screen is "done" without loading, empty, error, offline, permission, pending, and success states where relevant;
Amharic and English strings; accessibility checks; and the scan/PROOF.

Piece 0 meets the composition, bilingual, Amharic 200%, light/dark, sample/empty, overflow, and scan requirements. It
does **not** meet the full state requirement: loading, error, offline, permission, pending, and success paths are not
implemented, and no real-device or Amharic-reviewer sign-off exists. Do not describe Piece 0 as a finished product
screen.

---

## 11. Proof format

Every UI task ends with the real scan output:

```
PROOF 1: scan on <N> files (<scope>): colors=0 palette=0 brand-alpha=0 gradients=0 pills=0 badge-copy=0 uppercase=0 side-stripe=0 glass=0 motion=0 native=0 fake-copy=0 vh=0 emoji=0 | shapes=<n, justified> card-grids=<n, justified> heavy-type=<n, justified> off-grid=<n, justified> copy-tells=<n, justified>
PROOF 2: brand=#xxxxxx | ramp=neutral | zero badges, zero pale boxes, zero gradients, zero slop | sections=<name:composition, ... | quick> | waivers=<none | exact user words>
```

**Piece 0 proof (2026-12-09):**

```
PROOF 1: scan on 15 files (git changed): colors=0 palette=0 brand-alpha=0 gradients=0 pills=0 badge-copy=0 uppercase=0 side-stripe=0 glass=0 motion=0 native=0 fake-copy=0 vh=0 emoji=0 | shapes=0 card-grids=0 heavy-type=0 off-grid=0 copy-tells=0
```

Screenshots: `en-100-light`, `am-100-light`, `am-200-light`, `en-100-dark`, `empty-en-100-light`, `en-100-wide` in
[`docs/evidence/piece-0/`](docs/evidence/piece-0/). All six render at `scrollWidth === innerWidth` (360 px or 720 px)
with zero console errors. No `PROOF 2` line is claimed because the scanner does not emit one.

**Job-shell proof (2026-12-10):**

```
PROOF 1: scan on 37 files (all of apps/mobile/src, apps/admin/src, packages/ui-tokens/src): colors=0 palette=0 brand-alpha=0 gradients=0 pills=0 badge-copy=0 uppercase=0 side-stripe=0 glass=0 motion=0 native=0 fake-copy=0 vh=0 emoji=0 | shapes=0 card-grids=0 heavy-type=0 off-grid=0 copy-tells=0
```

Screenshots: `today-empty-en`, `new-lead-en`, `job-detail-lead-en`, `job-detail-survey-locked-en`, `jobs-list-en`,
`today-am`, `today-am-scale200`, `today-en-scale200`, `today-empty-en-dark` in
[`docs/evidence/job-shell/`](docs/evidence/job-shell/). Fifteen checkpoints report `scrollWidth === innerWidth` at 390
px and zero browser console errors. The shell uses the memory store on web and native SQLite on Android; only web has
been exercised. Survey and later gates remain locked, and no sync or server confirmation is shown.

This file remains the contract every later screen is measured against.

---

**Recorded decision:** accent B. Instrument blue, selected 2026-12-07 (D-016). Direction approved in conversation on
2026-12-09. A signed approval is still required before contractually treating the Direction as frozen.
