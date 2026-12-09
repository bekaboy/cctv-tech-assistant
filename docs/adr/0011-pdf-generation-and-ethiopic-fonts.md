# ADR-0011: PDF Generation and Ethiopic Fonts

- Status: Proposed; x86_64 spike passed; ARM64, real template/photos, and Amharic review pending
- Date: 2026-12-07
- Owner/decision-maker: Engineering
- Related requirements: QTE-012..013, HND-005..006, COM-010; OD-022
- Related research: PDF/Ethiopic note; [Phase 0 spike evidence](../testing/phase-0-pdf-ethiopic-spike.md)

## Context

Reports, quotes, commissioning records, and handover packs must render Amharic and English with correct Ethiopic
shaping, embedded fonts, photos, tables, and signatures. The engine choice affects runtime, accessibility, and
operations.

## Decision (proposed)

1. Spike **Playwright/Chromium HTML-to-PDF** first, with server-owned HTML templates and Noto Sans Ethiopic.
2. Spike **`@react-pdf/renderer`** as the lighter fallback.
3. Consider WeasyPrint/Typst only if both fail the shaping/quality/performance tests.
4. Use `pdf-lib` only for utility operations (merge/stamp/metadata), not primary layout.
5. Bundle the chosen OFL font with its licence; verify glyph coverage and shaping on real reports.
6. Generate PDFs in a worker, store privately, and serve short-lived signed links.
7. Do not claim full PDF/UA; state exactly what tagged/outline support the engine provides.

## Alternatives considered

- Chromium: best HTML fidelity, heavy runtime, partial tagging.
- React PDF: lightweight, but Ethiopic/shaping and complex layout unproven.
- WeasyPrint: strong typography/PDF-UA variant, Python runtime.
- Typst: fast/typography-first, new toolchain/template language.

## Consequences

Positive: one HTML template system if Chromium wins; good bilingual fidelity.

Negative: Chromium memory/patching on ARM64; engine lock-in; accessibility caveats.

Security: no arbitrary customer HTML; escape content; isolate the renderer; no credentials/internal cost in PDFs.

## Validation

- **Done on x86_64 (2026-12-07):** 32-camera bilingual sample rendered with Chromium; correct Ethiopic shaping, embedded
  fonts, selectable text, repeating table headers, tagged output, outline, and no overflow at 100% or 200%.
- **Done on x86_64:** median 248 ms for the 32-camera sample (5 runs, 240-254 ms); content deterministic across runs;
  PDF bytes differ only by metadata/timestamp.
- **Pending:** same test on the Oracle ARM64 pilot host with peak memory measurement.
- **Pending:** photos, real signatures, long customer names, production template, metadata-scrubbing policy.
- **Pending:** Amharic reviewer signs off the rendered PDF.
- Reconsider if performance, memory, or accessibility fails.

## Approval

No engine selected. The spike evidence supports Chromium as the leading candidate; final approval is blocked by ARM64
performance/memory, real report content, and Amharic review. See
[spike evidence](../testing/phase-0-pdf-ethiopic-spike.md).
