# PDF Generation and Ethiopic Font Pipeline

**Question:** Which server-side PDF approach can render bilingual Amharic/English handover reports, quotes, and
commissioning records with correct Ethiopic shaping, embedded fonts, and acceptable licensing/operations?

**Date accessed:** 2026-12-07  
**Status:** Spike executed on x86_64 2026-12-07; engine still unselected. See
[Phase 0 spike evidence](../testing/phase-0-pdf-ethiopic-spike.md).  
**Related:** OD-022, ADR-0011, requirements QTE-012..013, HND-005..006.

---

## 1. Requirements

1. Correct Ethiopic glyph shaping and line breaking in mixed Amharic/Latin text.
2. Embedded fonts; no dependency on fonts installed on the viewer device.
3. Selectable text and, where feasible, tagged PDF/bookmarks.
4. Page headers/footers, page numbers, signatures, tables, and photos.
5. Deterministic output for a given template/data version.
6. Acceptable generation time for a 32-camera job (target ≤ 10 s typical).
7. Runs on the pilot ARM64 Linux host or an approved worker.
8. Licence-compatible with commercial distribution.
9. No arbitrary customer HTML; all user content escaped.
10. Report language selectable per document, independent of UI language.

---

## 2. Font findings

| Font                  | Licence                   | Coverage                                                 | Notes                                                                      |
| --------------------- | ------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------- |
| Noto Sans Ethiopic    | SIL Open Font License 1.1 | Amharic and modern Ethiopic                              | Widely available; verify the exact release/checksum; good UI/PDF candidate |
| Abyssinica SIL        | SIL Open Font License 1.1 | Full Unicode Ethiopic blocks (per project documentation) | Strong alternative; check metrics and rendering with the chosen engine     |
| System Ethiopic fonts | Platform-dependent        | Varies                                                   | Never rely on viewer-installed fonts for PDFs                              |

**Script facts:**

- Ethiopic is written **left-to-right**. Do not set RTL for Amharic.
- Ethiopic requires OpenType shaping (ligatures, consonant-vowel forms). A PDF engine that merely draws glyphs without
  shaping will produce incorrect text.
- Mixed Amharic/Latin lines need a font fallback strategy: Ethiopic font for Amharic, Latin UI font for English, with
  consistent baselines and line height.
- Test strings must include: `አማርኛ`, `ግዕዝ`, `ኢትዮጵያ`, mixed `ካሜራ IP 192.168.1.10`, punctuation, and long wrapping labels.
- Test at 100% and 200% text scale, in tables, buttons, headers, and PDF footers.

**Licence rule:** bundle the font file with its OFL notice; do not rename or sell the font; verify the exact font file's
licence and version before release.

---

## 3. Engine candidates

### 3.1 Playwright/Chromium HTML-to-PDF

**How it works:** render a server-owned HTML template in headless Chromium, print to PDF.

**Strengths:**

- Mature HTML/CSS layout; tables, page breaks, images, headers/footers.
- Good font loading and shaping via Chromium's text stack.
- Supports `tagged: true` and `outline: true` in Playwright's PDF options (verified during prior research).
- One template system for admin preview and PDF.
- Node/TypeScript tooling fits the backend.

**Weaknesses:**

- Chromium is a large runtime dependency; container image and memory footprint matter on a small ARM64 VM.
- Tagged PDF is **not** the same as full PDF/UA compliance. Do not claim accessibility certification.
- Headless browser security/patching and sandboxing require care.
- Generation is heavier than a pure library; queue it on a worker.
- Font loading must be deterministic (local files, not network fonts).

**Verdict:** **first spike candidate** for report fidelity and bilingual shaping. Do not claim PDF/UA.

### 3.2 `@react-pdf/renderer`

**How it works:** React component tree → PDF in Node.

**Strengths:**

- MIT; TypeScript/React fit.
- Good for structured documents; no browser runtime.
- Font registration/embedding supported.

**Weaknesses:**

- Ethiopic shaping must be proven; font/layout support is narrower than Chromium.
- Complex tables/page breaks can be painful.
- Accessibility/tagging support is limited.
- Template preview and PDF layout may diverge from the web admin.

**Verdict:** **second spike candidate** if Chromium is too heavy; test real Amharic reports before choosing.

### 3.3 `pdf-lib`

**Strengths:** MIT, low-level, good for filling existing PDFs, merging, metadata, signatures. **Weaknesses:** not a
layout engine; text shaping/font embedding is manual; poor fit for rich bilingual reports. **Verdict:** utility only
(stamping, merging, metadata), not the primary report engine.

### 3.4 WeasyPrint

**Strengths:** HTML/CSS → PDF in Python; good typography; PDF/UA variant support has improved; smaller than Chromium.
**Weaknesses:** adds Python runtime and deployment complexity; CSS coverage differs from browser; font shaping must be
tested; PDF/UA support has caveats. **Verdict:** fallback if Chromium is operationally unsuitable and a Python worker is
acceptable.

### 3.5 Typst

**Strengths:** fast Rust typesetter; PDF/UA variant support; good typography. **Weaknesses:** new template
language/toolchain; integration and font handling need a spike; team familiarity is low. **Verdict:** experimental
fallback; not the first choice for a small team.

---

## 4. Comparison

| Criterion              | Chromium                        | React PDF        | WeasyPrint           | Typst                |
| ---------------------- | ------------------------------- | ---------------- | -------------------- | -------------------- |
| Ethiopic shaping       | Likely strong; prove            | Unproven         | Likely strong; prove | Likely strong; prove |
| HTML/CSS templates     | Yes                             | React primitives | Yes                  | No (Typst)           |
| Runtime weight         | High                            | Low              | Medium               | Low                  |
| ARM64 pilot            | Possible; memory risk           | Good             | Good                 | Good                 |
| Tagged PDF             | Partial (`tagged`)              | Limited          | PDF/UA variant       | PDF/UA variant       |
| Operational complexity | Browser sandbox/patching        | Low              | Python + libs        | Rust toolchain       |
| Licence                | Apache-2.0/BSD-style components | MIT              | BSD-3-Clause         | Apache-2.0           |
| Best fit               | Report fidelity                 | Simple docs      | Python shop          | Typography-first     |

Licences must be re-verified for the exact versions and transitive dependencies before release.

---

## 5. Recommended decision path

1. **Spike A (primary):** Playwright Chromium + server HTML template + Noto Sans Ethiopic.
   - Generate a 32-camera bilingual report with photos, tables, signatures, headers/footers.
   - Verify shaping, line breaks, selectable text, tagged/outline output, generation time, memory, and ARM64 behavior.
2. **Spike B (fallback):** `@react-pdf/renderer` with the same content and font.
   - Compare shaping, layout effort, and accessibility output.
3. **Spike C (only if A/B fail):** WeasyPrint or Typst on a worker.
4. Choose the engine by evidence, record ADR-0011, then build the template system.

**Do not choose an engine from a blog post or a font demo.** The spike must use the real report template and real
Amharic text reviewed by a fluent speaker.

---

## 6. Template architecture

- Server-owned, versioned templates. No customer-supplied HTML.
- Template input is a **snapshot**: job, quote version, design version, test results, assets, organization branding.
- Escape all user content; use an allowlist for fields.
- Internal cost/margin and credentials are excluded by the snapshot builder, not hidden with CSS.
- Language is a parameter (`am` or `en`); the template uses typed translation keys, not concatenated sentences.
- Report metadata: template version, source versions, generated_at, language, hash.
- Generated PDFs are immutable; regeneration creates a new version.
- Store in private object storage; signed, short-lived download.

---

## 7. Report set

| Report                 | Audience          | Key content                                                                   | Phase    |
| ---------------------- | ----------------- | ----------------------------------------------------------------------------- | -------- |
| Survey summary         | Internal/customer | Site, areas, positions, photos, assumptions, unknowns                         | MVP      |
| Coverage/design report | Internal/customer | Camera purposes, FOV, px/m, pass/marginal/fail/insufficient, why              | MVP      |
| Quote                  | Customer          | Version, lines, quantities, unit prices, totals, tax state, terms             | MVP      |
| Installation job pack  | Installer         | Scope, layout, cable schedule, tasks, deviations                              | MVP-lite |
| Commissioning record   | Customer/internal | Tests, measured values, evidence, exceptions, sign-off                        | MVP-lite |
| Handover pack          | Customer          | Assets, QR labels, credentials handover note (outside app), maintenance start | MVP-lite |
| Maintenance visit      | Customer/internal | Findings, work done, next visit                                               | Phase 2  |

No report may show a payment status, price, or subscription claim in the current phase.

---

## 8. Acceptance tests

- [ ] Amharic text renders with correct shaping in headings, body, tables, and footers.
- [ ] Mixed Amharic/English lines do not overlap or clip.
- [ ] Font is embedded; opening on a clean device shows the same glyphs.
- [ ] Text is selectable; copy/paste preserves Amharic.
- [ ] Page breaks do not split a table row or signature block incorrectly.
- [ ] 32-camera report completes within the target on the pilot hardware.
- [ ] Output is deterministic for the same input/version (except generation timestamp).
- [ ] Internal cost/margin is absent from customer PDFs.
- [ ] No credentials, tokens, or private URLs appear in the PDF.
- [ ] PDF metadata does not leak author/user paths or internal IDs.
- [ ] Accessibility claims are limited to what the engine actually provides.
- [ ] Amharic reviewer signs off the rendered document, not just the string file.

---

## 8.1 Spike evidence (2026-12-07)

Chromium 155 + Playwright 1.64 + local Noto Sans Ethiopic were exercised on a 5-page, 32-camera sample and a 4-page
extract on x86_64 Linux.

Verified on that host:

- Ethiopic shaping and mixed Amharic/Latin lines rendered without overlap or tofu.
- Fonts embedded and subset (`pdffonts`: `emb yes`, `sub yes`, `uni yes`).
- Text remained selectable; `pdftotext` recovered the Amharic strings.
- Headers/footers, page numbers, and Amharic footer copy rendered.
- Tagged PDF (`Tagged: yes`) and a 9-entry outline were produced.
- Median generation time was 248 ms over 5 runs (240-254 ms), far below the 10 s target.
- Content was deterministic across runs; PDF bytes differed only by timestamp/metadata.
- 200% text scale was made overflow-free by switching tables to stacked rows.

Not verified, and therefore still release-blocking:

- ARM64 pilot-hardware time and memory.
- Photos, real signatures, long customer names, and the production template.
- Outline order/hierarchy and screen-reader behavior.
- Metadata-scrubbing policy (Creator/Producer expose Chromium and OS strings).
- Font licence for the exact production file: the distro package ships Apache-2.0 while upstream Noto is OFL-1.1; pin
  upstream.
- Amharic technical reviewer sign-off.

The detailed results, commands, and artifacts are in [Phase 0 spike evidence](../testing/phase-0-pdf-ethiopic-spike.md).
This does not select an engine.

---

## 9. Open decisions

- Engine selection after spikes (OD-022).
- Font choice between Noto Sans Ethiopic and Abyssinica SIL; test metrics and file size.
- Whether tagged PDF/bookmarks are required for MVP or a later accessibility gate.
- Whether PDF generation runs in the API process or a dedicated worker (worker recommended).
- Maximum report size/page count and photo resolution.
- Retention period for generated PDFs.

**Research status:** Font licences and script direction are verified. Engine capabilities are reported and must be
proven on the real template, real font files, and pilot hardware.
