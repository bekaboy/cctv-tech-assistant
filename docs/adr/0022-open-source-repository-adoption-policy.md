# ADR-0022: Open-Source Repository and Data Adoption Policy

- Status: Proposed
- Date: 2026-12-07
- Owner/decision-maker: Engineering/legal
- Related requirements: equipment data, integrations, supply chain
- Related research: repository survey; equipment intelligence; PDF note

## Context

The project has surveyed equipment datasets, ONVIF clients, offline databases, asset/quote/signature systems, network
documentation, access-control libraries, coverage planners, and PDF/font tools. Some are permissively licensed, some are
AGPL/ELv2/NC, and some have unclear rights. Using them without a policy would create legal and security risk.

## Decision

Adopt a four-category policy:

1. **Runtime dependency** — permissive licence (MIT/Apache-2.0/BSD/ISC), security review, pinned version, SBOM/notices,
   CI licence scan.
2. **Data source** — licence review, pinned commit/tag/checksum, provenance, QA, trademark/takedown review, no runtime
   trust.
3. **Pattern reference** — read-only; no code/assets/copy copied; used to validate UX/domain patterns.
4. **Rejected** — NC, unclear, or incompatible licence; no use.

Specific decisions:

- `ch-bas/cctv-camera-database`: data source candidate (CC0 data; trademark caveat).
- `agsh/onvif`: runtime candidate for Phase 3 (MIT).
- NetBox/devicetype-library: pattern/data candidate for Phase 3 (Apache-2.0/CC0).
- WatermelonDB/PowerSync: rejected for MVP (keep SQLite/outbox).
- Snipe-IT/DocuSeal/Leosac: pattern references only (AGPL-3.0).
- InvoiceNinja: pattern reference only (ELv2).
- Aporta: pattern reference only (EPL-2.0).
- StrixCamDB: rejected (CC BY-NC 4.0).
- Coverage planners: UX references only; no production dependency.
- PDF/font libraries: spike candidates under their respective licences.

Rules:

- No copy-paste from a repo with an incompatible licence.
- Record source URL, commit/tag, licence file, access date, and decision.
- Keep `THIRD_PARTY_NOTICES` and an SBOM once code exists.
- CI fails on unapproved licences.
- Re-verify before public/commercial release.
- If ambiguous, stop and ask legal; do not assume.

## Alternatives considered

- **Use anything on GitHub:** unacceptable legal/supply-chain risk.
- **No open-source use:** slower and unnecessary; permissive libraries are valuable.
- **Blanket AGPL acceptance:** incompatible with the intended proprietary product; rejected.

## Consequences

Positive: clear guardrails, faster review, defensible provenance.

Negative: some useful code cannot be copied; licence review adds work.

Security: pinned versions, dependency scanning, and no execution of upstream scripts reduce supply-chain risk.

## Validation

- Licence scan in CI.
- Import manifest/checksum for data.
- Legal review of the equipment source and any copyleft question.
- Reconsider specific repos through their own ADRs.

## Approval

No approval recorded. Proposed.
