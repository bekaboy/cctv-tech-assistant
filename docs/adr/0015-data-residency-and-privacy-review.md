# ADR-0015: Data Residency, Privacy, and Cross-Border Transfer

- Status: Blocked
- Date: 2026-12-07
- Owner/decision-maker: Owner/legal
- Related requirements: SRV-011, QTE-009, NFR privacy; OD-009, OD-016; B-002
- Related research: privacy note; hosting note

## Context

The product processes customer names, addresses, photos, signatures, device metadata, and job evidence. Oracle
Johannesburg hosting may involve cross-border transfer. Ethiopian Personal Data Protection Proclamation No. 1321/2024
and related requirements need qualified legal review. This ADR cannot be accepted by engineering alone.

## Decision (proposed)

- Do not collect real pilot data until a reviewed privacy notice, consent flow, retention schedule, processor list, and
  cross-border assessment exist.
- Prefer data minimization and private storage.
- Keep customer PII separate from equipment/catalogue data.
- Provide access/export/deletion paths subject to legal retention.
- Use processor agreements and documented security controls.
- Treat Oracle Johannesburg as a **pilot hosting location**, not a compliance conclusion.
- Revisit production hosting with counsel and a data-residency decision.

## Alternatives considered

- **Assume free-tier Johannesburg is compliant:** unacceptable; rejected.
- **Host in Ethiopia only:** may be preferable legally but provider/cost/ops unconfirmed; not decided.
- **No real data until production:** blocks pilot validation; not acceptable long-term.

## Consequences

Positive: avoids unlawful pilot data processing; builds trust.

Negative: pilot timeline depends on legal review; may require hosting changes.

Security: privacy controls overlap with authz, encryption, retention, and incident response.

## Validation

- Counsel-reviewed data map, notice, consent, retention, processor terms, transfer assessment.
- Pilot customer agreement/DPA.
- Deletion/export test.
- Reconsider when legal opinion and hosting decision exist.

## Approval

Blocked. No legal approval recorded; this document is not legal advice.
