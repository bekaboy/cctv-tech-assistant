# ADR-0018: Admin Support-Access Scope

- Status: Proposed; privacy review required
- Date: 2026-12-07
- Owner/decision-maker: Owner/security/privacy
- Related requirements: ADM-007..012; OD-017
- Related research: privacy note; threat model

## Context

Platform admins may need to help a pilot customer, but default browse access to customer jobs would violate tenant
privacy and create a high-risk insider capability. The product needs a support path that is narrow, consented, and
audited.

## Decision (proposed)

- No default platform-wide job browse.
- Support access is a **scoped, time-bound grant** requested by the customer or approved by an authorized owner, with a
  reason and ticket reference.
- The grant names the organization, job(s), actions (read/export), and expiry.
- Every support action is audited; the customer can see the access record.
- Support cannot see credentials (none stored), payment data (deferred), or unrelated jobs.
- Break-glass access requires MFA, a second approver, and post-incident review.
- Admin MFA and least privilege are mandatory.
- No impersonation without explicit, audited consent.

## Alternatives considered

- **Superadmin browse:** simple but unacceptable privacy risk; rejected.
- **No support access:** safest but poor pilot support; rejected.
- **Screen sharing only:** useful but not always possible; can complement scoped access.

## Consequences

Positive: privacy-preserving support, auditability, customer trust.

Negative: more support friction; grant workflow to build; break-glass process.

Security: insider threat controls, least privilege, audit, expiry, and customer visibility.

## Validation

- Support grant/expiry/audit tests.
- Cross-tenant access denied by default.
- Customer-visible access log.
- Privacy/legal review before pilot.

## Approval

No approval recorded. Proposed; OD-017 and legal review must close.
