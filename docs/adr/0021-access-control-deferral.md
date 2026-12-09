# ADR-0021: Access-Control Expansion Deferred

- Status: Proposed
- Date: 2026-12-07
- Owner/decision-maker: Product/security
- Related requirements: future scope; D-002/D-015
- Related research: repository survey; OSDP/Leosac/Aporta

## Context

CCTV technicians increasingly encounter access control (doors, readers, controllers, credentials). The product could
document access-control scope in the job file, but hardware integration is materially different from CCTV: door safety,
credential privacy, tamper/alarm semantics, and regulatory expectations.

## Decision

- MVP documents access-control **scope only** if a job needs it: doors, readers, controllers, lock types, credential
  policy, commissioning checks.
- No hardware integration, credential enrollment, door control, or OSDP runtime in MVP.
- OSDP/Leosac/Aporta remain references, not dependencies.
- A future integration requires a separate ADR, partner hardware, security/safety review, and customer contracts.
- Do not imply access-control certification or compatibility.

## Alternatives considered

- **Integrate OSDP now:** high safety/security scope, unproven demand; rejected.
- **Ignore access control entirely:** loses a real adjacency; rejected; documentation-only scope is enough.
- **Cloud-managed access control:** different product/business; rejected.

## Consequences

Positive: focus, safety, no premature credential/door-control risk.

Negative: limited adjacency value until a future phase; sales may ask for more.

Security: door control is safety-critical; deferral reduces risk.

## Validation

- Pilot interviews confirm whether documentation-only scope is useful.
- If demand is strong, scope a partner-based integration with legal/security review.
- Reconsider with a new ADR.

## Approval

No approval recorded. Proposed.
