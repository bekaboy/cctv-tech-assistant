# ADR-0013: No Camera/NVR Credentials in MVP

- Status: Proposed (security scope decision; not owner-approved)
- Date: 2026-12-07
- Owner/decision-maker: Security/product (owner approval pending)
- Related requirements: INS-006, SEC; D-013
- Related research: ONVIF/diagnostics boundary; mobile security

## Context

Technicians often hold camera/NVR admin credentials. Storing them would create a high-value secret store requiring
vaulting, rotation, access audit, break-glass, and incident response. The MVP does not need to configure devices; it
needs to document, design, quote, commission, and hand over. Credential handover can happen outside the app.

## Decision

- Do **not** store camera, NVR, switch, or router credentials in the MVP.
- Do not ask users to type them into survey/install forms.
- Do not put them in notes, photos, PDFs, or exports.
- Configuration guidance may describe steps but never embed credentials or default passwords.
- Any future credential feature requires a vault-backed design, ADR, security review, and customer contract.

## Alternatives considered

- **Encrypted local vault now:** useful but high risk/complexity; deferred.
- **Server-side vault now:** adds auth/audit/rotation scope; deferred.
- **Store in notes "just in case":** unacceptable; rejected.

## Consequences

Positive: smaller attack surface; simpler compliance; no credential breach blast radius.

Negative: some configuration workflows remain manual/outside the app; future diagnostics need a credential plan.

Security: this is a deliberate limitation, not a claim that the product is credential-free everywhere; support staff
must not request credentials in tickets.

## Validation

- Code/UI scan for credential fields/default passwords.
- Support script says "do not send credentials."
- Future diagnostics ADR must address vaulting before any credential collection.
- Owner must approve the scope decision; until then, treat it as proposed.

## Approval

No approval recorded. Proposed; D-013 is not owner-approved.
