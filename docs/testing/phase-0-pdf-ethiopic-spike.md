# Phase 0 Spike: PDF and Ethiopic Rendering

**Status:** Executed on x86_64 Linux on 2026-12-07. **Partial evidence; not release approval.**  
**Related:** ADR-0011, OD-022, `docs/research/2026-12-07-pdf-and-ethiopic.md`, requirements QTE-012..013 and
HND-005..006.  
**Purpose:** Prove or disprove that a server-owned HTML template rendered by headless Chromium can produce a bilingual
Amharic/English report with correct Ethiopic rendering, embedded fonts, selectable text, page furniture, tagged output,
and acceptable generation time.

---

## 1. Environment

| Item              | Value                                                                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Host              | Arch Linux, x86_64; not the Oracle ARM64 pilot host                                                                                                 |
| Node.js           | `v26.7.0`                                                                                                                                           |
| Playwright module | `1.64.1` (drives the system Chromium via `executablePath`)                                                                                          |
| Chromium          | `155.0.8059.84` (Arch package; rolling, not pinned by the project)                                                                                  |
| Fonts             | `noto-fonts 1:2026.10.01-1`; Noto Sans Ethiopic Regular/Bold                                                                                        |
| Font SHA-256      | Regular `f6f7fc379db9438959a2b0527e7a2cf36ea9c84626d56ec444fff37fc24c3c10`; Bold `b45f16db963a94ccb6590b65d3b0e48f55cde011f7c0d4f3c00531e6b8500d6f` |
| PDF inspection    | Poppler `26.10.0` (`pdfinfo`, `pdffonts`, `pdftotext`, `pdftoppm`); qpdf `12.4.2`                                                                   |
| Output            | A4, 16 mm side margins, 24 mm top, 20 mm bottom; headers/footers via Playwright                                                                     |

**Font licence caveat:** the installed `noto-fonts` package ships an Apache-2.0 `LICENSE`, while upstream Noto fonts are
published under the SIL Open Font License 1.1. The spike used the distro files. Production must download the exact font
release from upstream, verify its checksum and OFL notice, and bundle that file. Do not treat the distro package licence
as the font licence without review.

---

## 2. Artifacts

All artifacts are under `spikes/phase-0/pdf-ethiopic/`:

| Artifact                     | Description                                                                              |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| `report.css`                 | A4 report styles; neutral tokens, accent B, survey tick rule, no badges/chips/gradients  |
| `report-32cam.html`          | Five-page bilingual report: cover, survey/assumptions, 32-camera schedule, commissioning |
| `sample-4page.html`          | Four-page extract: cover, survey, 8-camera schedule, sign-off                            |
| `generate.cjs`               | Local HTTP server + Playwright renderer; no external requests, no remote fonts           |
| `out/handover-32cam.pdf`     | 5 pages, tagged, outline, 226,152 bytes                                                  |
| `out/sample-4page.pdf`       | 4 pages, tagged, 141,217 bytes                                                           |
| `out/handover-32cam-200.pdf` | 27 pages, tagged, 200% text scale, 263,144 bytes                                         |
| `out/png/`                   | Rendered page previews used for visual inspection                                        |
| `out/results.json`           | Measured generation times, overflow audit, font-load status                              |

The report content is explicitly marked **sample — not a real job** in English and Amharic. It contains no customer
data, credentials, prices, payment state, or real serial numbers.

---

## 3. Method

```bash
cd spikes/phase-0/pdf-ethiopic
NODE_PATH=/home/paradox/.local/share/mise/installs/npm-playwright/latest/node_modules \
  node generate.cjs
```

The script serves only local files over `127.0.0.1`: the two HTML templates, the CSS, and the two font files. It waits
for `document.fonts.ready`, audits every element for horizontal overflow at a print-content width of 673 CSS px, then
prints with Chromium. Each render enables `tagged` and `outline`.

Verification commands:

```bash
pdfinfo out/handover-32cam.pdf
pdffonts out/handover-32cam.pdf
pdftotext -layout out/handover-32cam.pdf -
pdftoppm -r 110 -png out/handover-32cam.pdf out/png/32cam
qpdf --qdf --object-streams=disable out/handover-32cam.pdf /tmp/32cam-qdf.pdf
grep -a '/Outlines' /tmp/32cam-qdf.pdf
```

---

## 4. Results

| Test                                                                   | Result                  | Evidence                                                                                                                                                    |
| ---------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ethiopic glyph rendering in headings, body, tables, and footers        | **Pass on this host**   | Visual inspection of pages 1-5 at 110 dpi; no tofu or overlap                                                                                               |
| Mixed Amharic/Latin lines (`ካሜራ IP 192.168.1.10`, `Channel 3 / ቻናል 3`) | **Pass**                | Page 2 render; text extraction preserves the mixed string                                                                                                   |
| Ethiopic punctuation and numerals (`፡ ። ፣ ፤ ፥ ፦ ፧ ፨`, `፩ ፪ ፫ ፲ ፻ ፲፻`)  | **Pass**                | Visual and `pdftotext`                                                                                                                                      |
| Font embedding                                                         | **Pass**                | `pdffonts`: `NotoSansEthiopic-Regular/Bold`, `emb yes`, `sub yes`, `uni yes`                                                                                |
| Selectable/copyable text                                               | **Pass**                | `pdftotext` finds `አማርኛ`, `ግዕዝ`, `ኢትዮጵያ`, `የማስረከቢያ ሪፖርት`, `SAMPLE-B4`, totals                                                                               |
| Page header/footer and page numbers                                    | **Pass**                | Footer extracts as `Page 5 of 5 · ገጽ 5 ከ 5`; Amharic in footer                                                                                              |
| Table headers repeat; rows do not split                                | **Pass with a note**    | Visual pages 3-4; a group heading can sit at the bottom of one page while its rows continue on the next                                                     |
| Tagged PDF                                                             | **Pass, limited claim** | `pdfinfo`: `Tagged: yes`; `/StructTreeRoot` present. This is not PDF/UA certification                                                                       |
| Outline/bookmarks                                                      | **Pass with a note**    | 9 outline entries with UTF-16BE titles; verify ordering and hierarchy in a real viewer before release                                                       |
| 32-camera generation time                                              | **Pass on this host**   | 5 runs: 246, 252, 240, 248, 254 ms; median **248 ms**, range 240-254 ms. Target is ≤ 10 s; ARM64 pilot untested                                             |
| Deterministic content for identical input                              | **Pass**                | Two runs produced identical extracted text (SHA-256 `f87a0ae0…`) and identical page-image hashes; PDF byte hashes differ because timestamps/metadata differ |
| 200% text scale with no horizontal clipping                            | **Pass after fix**      | Overflow audit 0 elements; document width 673/673 CSS px. Tables switch to stacked rows. Page count rises from 5 to 27                                      |
| No user path, URL, token, or password in text                          | **Pass on sample**      | `pdftotext` clean for `/home/paradox`, `127.0.0.1`, `file://`, `password`, `token`                                                                          |
| Metadata leaks user path                                               | **No path found**       | Title is the template title; Creator is the Chromium UA string; Producer is `Skia/PDF m155`. Decide whether to scrub these in production                    |
| Internal cost/margin absent                                            | **By construction**     | Not present in the sample snapshot; the production snapshot builder must enforce this                                                                       |
| Photos and real signatures                                             | **Not tested**          | The sample has signature rules only, no photo pipeline                                                                                                      |
| Amharic technical reviewer sign-off                                    | **Not done**            | Human review remains a release gate                                                                                                                         |
| ARM64 pilot hardware / memory                                          | **Not tested**          | x86_64 desktop only; Chromium RSS and cold-start on the Oracle VM remain unknown                                                                            |
| Full 32-camera production template                                     | **Not tested**          | The spike uses a purpose-built sample template, not the eventual report template                                                                            |

### 4.1 Overflow audit

At print-content width the normal and four-page documents reported zero overflowing elements. The first 200% attempt
overflowed the camera and survey tables (document width 1030 px vs 673 px) because fixed columns could not shrink. The
fix was a stacked-row layout at 200%, with each cell labelled from its table header. After the fix the 200% document
reports zero overflow.

### 4.2 Determinism

The first and second renders of the same HTML produced:

- Identical `pdftotext -layout` output (same SHA-256).
- Identical per-page PNG hashes at 90 dpi for all five pages.
- Different PDF byte hashes (`f457304c…` vs `48fe96ee…`), consistent with differing `/CreationDate` and `/ModDate`.

This supports deterministic **content** while acknowledging that byte-for-byte determinism requires metadata
normalization or post-processing.

---

## 5. Findings

1. **Chromium is viable for the report pipeline.** It rendered the sampled Ethiopic text correctly, embedded the fonts,
   kept text selectable, produced repeating table headers, generated tagged output, and created usable bookmarks.
   Generation time on this host has a wide margin against the 10 s target.
2. **The font licence must be pinned from upstream.** The distro package's Apache-2.0 licence does not by itself
   establish OFL-1.1 terms for the font file. Bundle the exact upstream release and its OFL notice, and record the
   checksum.
3. **A blanket 200% scale is not a large-print report design.** It preserved content and avoided clipping, but expanded
   the report from 5 to 27 pages and left the 8 px header/footer fixed. Build a dedicated large-print template with
   larger furniture, fewer columns per page, and deliberate page breaks.
4. **Tagged PDF is not PDF/UA.** The output is tagged and has an outline, but no compliance claim is supported.
   Accessibility claims must be limited to what the engine actually provides.
5. **The Chromium runtime is a production dependency.** Use a pinned Playwright-managed Chromium build, not a rolling
   distro package, and measure memory/startup on the ARM64 pilot host before selecting the engine.
6. **Real content is still required.** Photos, actual signatures, long customer names, real Amharic report copy,
   malformed inputs, and a fluent reviewer's sign-off are not covered by this spike.
7. **Metadata policy is unresolved.** The PDF exposes Chromium/OS strings in Creator/Producer. If the privacy model
   forbids that, add a metadata-scrubbing step or configure the renderer accordingly.

---

## 6. Decision status

**ADR-0011 remains Proposed.** The spike moves Chromium from "unproven first candidate" to "leading candidate with
partial evidence." It does not select the engine because the ARM64 pilot host, real report template, photos/signatures,
metadata policy, and Amharic reviewer are still untested.

Recommended next steps:

1. Re-run the same template on the Oracle ARM64 host; record wall time and peak memory for a 32-camera report.
2. Add a photo, a signature image, and a long wrapping customer name; verify page breaks and image embedding.
3. Review outline order and tagged structure in a desktop PDF viewer and with a screen reader.
4. Pin the upstream Noto Sans Ethiopic release and OFL notice; remove reliance on distro fonts.
5. Build the dedicated large-print variant and test it at 200%.
6. Have a fluent Amharic technical reviewer inspect the rendered document.
7. Only then accept ADR-0011 and select the engine.

---

## 7. Reproduction notes

- No network is required; the renderer requests only local files.
- Playwright is resolved from the globally installed module. The project will pin its own Playwright and Chromium
  versions at scaffold.
- `out/results.json` records each render's duration, overflow audit, and font-load status.
- The PDFs are sample artifacts, not production records. Do not present them as customer evidence or a compliance
  result.
