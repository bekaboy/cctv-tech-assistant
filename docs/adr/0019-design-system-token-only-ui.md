# ADR-0019: Token-Only UI and Pure-Neutral Design System

- Status: Proposed; accent B selected 2026-12-07; Direction approval and signature pending
- Date: 2026-12-07
- Owner/decision-maker: Product/design/engineering
- Related requirements: design mandate; accessibility; bilingual UX
- Related research: `design-taste-SKILL.md`; `DESIGN.md`

## Context

The initial design blueprint proposed a teal brand, status badges/chips, colored result boxes, greeting headlines, and
card-heavy screens. Those patterns conflict with the mandatory design skill and create a generic dashboard rather than a
field instrument. The product needs one enforceable visual language across mobile, admin, and PWA.

## Decision

- Adopt `DESIGN.md` as the visual contract: pure-neutral surfaces, one accent, token-only colors, 4/8 spacing, 6/10/16
  radii, two font families, text+dot status, no pills/badges/gradients/side stripes/glass/emoji.
- Use Inter for Latin UI and Noto Sans Ethiopic for Amharic; no third family.
- Use the **survey tick rule** as the signature.
- Status is plain text + 6–8 px dot; no colored boxes.
- Cards only for separable objects (job, file, person, asset), never for features/steps/stats.
- One focal action and one primary CTA per view.
- No UI build until the token file for the selected accent passes contrast.
- Run the design scan and print the 2-line PROOF for every UI task.

## Alternatives considered

- **Keep the teal/badge system:** conflicts with the skill and field clarity; rejected.
- **Multiple accent colors:** weakens hierarchy and increases slop risk; rejected.
- **Third mono font:** violates the two-family limit; use tabular Inter instead.

## Consequences

Positive: consistent, accessible, distinctive, enforceable.

Negative: less decorative freedom; some conventional dashboard patterns are unavailable; changing the accent now
requires a new owner decision and an ADR update.

Security: no direct security impact; accessibility and honest status reduce field error risk.

## Validation

- Accent B contrast measured 2026-12-07 (`DESIGN.md` §1.2); token-file check pending scaffold.
- Contrast check on the selected accent.
- Design scan clean on all UI files.
- Manual checks at 360/768/1024/1440.
- Amharic long-string and 200% text tests.
- Reconsider only with a new ADR and owner approval.

## Approval

Owner selected accent B on 2026-12-07 and directed Phase 0 spikes. Direction approval and formal signature remain open.
