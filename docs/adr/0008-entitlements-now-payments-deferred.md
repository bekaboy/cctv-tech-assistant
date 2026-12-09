# ADR-0008: Entitlements Now, Payments Deferred

- Status: Accepted (owner direction D-011 recorded 2026-12-07; formal signature pending)
- Date: 2026-12-07
- Owner/decision-maker: Product owner
- Related requirements: IDN-005..006, TEA-007, OFF-009; D-011
- Related research: payments note; provider research

## Context

The owner has deferred all payment and subscription-purchase work. The product still needs to control pilot access,
seats, and features, and the architecture should not paint itself into a corner for a future payment phase.

## Decision

- Implement an **entitlement seam**: organization feature/seat/status state, admin-provisioned for the pilot,
  server-authoritative.
- No payment tables, endpoints, checkout, receipt upload, price, trial, billing UI, or purchase CTA in the current
  phase.
- No payment admin screens.
- A future payment phase requires a new ADR, provider/merchant evidence, tax/refund policy, and end-to-end tests.
- Offline clients may cache a signed entitlement snapshot with a bounded grace window; exact grace is OPEN.
- A revoked/suspended organization loses protected access after policy limits, but local evidence is not destroyed.

## Alternatives considered

- **Build payments now:** blocked by missing prices, merchant access, tax/legal policy, and store rules; rejected.
- **No entitlement concept:** pilot access would be ad hoc and hard to evolve; rejected.
- **Hardcode pilot access in the client:** insecure and unmaintainable; rejected.

## Consequences

Positive: focus on the field workflow; no fake commercial state; future seam exists.

Negative: no revenue in the current phase; pilot access is manual; entitlement cache/grace must be designed carefully.

Security: entitlement checks are server-authoritative; signed snapshots must be verified; no client-only unlock.

## Validation

- Admin can provision/suspend a pilot organization; API enforces features/seats.
- UI shows access status without price/purchase language.
- Grep/scan for payment claims returns zero in product UI.
- Reconsider only when the owner approves the commercial phase.

## Approval

Owner direction recorded (D-011). Formal approval signature/date not recorded.
