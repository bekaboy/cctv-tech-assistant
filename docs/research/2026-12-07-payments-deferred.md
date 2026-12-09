# Payments: Deferred Architecture Seam

**Question:** What must be true before any payment, subscription purchase, or billing UI is built?

**Date accessed:** 2026-12-07  
**Status:** **Deferred by D-011.** No payment implementation, price, trial, receipt upload, checkout, or purchase CTA is
in current scope.  
**Related:** D-010, D-011, ADR-0008, OD-002, OD-006, B-006.

---

## 1. Current scope

- No payment tables, endpoints, screens, receipts, or provider SDKs.
- No ETB price, plan name, trial, grace period, refund policy, or purchase promise in the product.
- An **entitlement seam** may exist for pilot access: an organization has features/seats/status provisioned by an admin.
- Admin payment screens are absent.
- Documentation may describe a future architecture, but must label it deferred and unimplemented.

---

## 2. Future direction (not approved for build)

| Stage | Approach                         | Why                                                                             |
| ----- | -------------------------------- | ------------------------------------------------------------------------------- |
| First | Manual CBE/Telebirr verification | Avoids dependence on unconfirmed merchant APIs                                  |
| Later | Chapa or another gateway         | Automates collection/reconciliation when merchant access and fees are confirmed |

**Manual verification rule:** a screenshot or client-side "I paid" claim is not proof. Verification must use trusted
bank/provider records, a unique reference, amount/currency checks, and an audited reviewer action. Never grant access
from a return URL.

---

## 3. Future domain sketch (do not implement now)

- `plans` (name, duration, seat limit, features, price ref).
- `subscriptions` (organization, plan, status, period, provider refs).
- `entitlement_snapshots` (features, seats, issued_at, expires_at, grace_until, signature).
- `payment_intents` / `payment_events` (provider, amount minor, currency, status, idempotency key).
- `manual_verifications` (reviewer, reference, evidence file, decision, reason).
- `refunds` / `credits` (future).
- Audit events for every state change.

All money is integer minor units + currency; ETB has two decimal minor units for display. One ETB price everywhere; no
channel markup.

---

## 4. Security and fraud requirements (future)

- Provider webhook signature verification.
- Idempotency and replay protection.
- Amount/currency/reference checks before entitlement.
- No access from a client return URL.
- Reconciliation report and exception queue.
- Refund/chargeback handling.
- Tax configuration; do not calculate tax until approved.
- Store only necessary payment evidence; protect it.
- Separate payment reviewer role with audit.
- Platform/store policy review before any in-app purchase UI.

---

## 5. Open decisions

- OD-002: plans, prices, durations, entitlements, trial, grace, refunds.
- OD-003: tax/VAT treatment and receipt wording.
- OD-005: offline entitlement grace.
- OD-006: payment rails/merchant onboarding.
- B-006: merchant accounts.
- Whether Chapa supports the required settlement/refund flow for this business.
- Whether CBE means bank transfer, CBEBirr, or a merchant API; do not conflate them.

**Research status:** Deferred. Provider capabilities and merchant eligibility are unconfirmed. No payment success claim
exists.
