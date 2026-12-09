# ADR-0007: Authentication, Sessions, and Device Identity

- Status: Proposed
- Date: 2026-12-07
- Owner/decision-maker: Engineering/security
- Related requirements: IDN-001..012; NFR security
- Related research: Expo SecureStore; OWASP ASVS; device crypto spike

## Context

The product needs account authentication, organization membership, role-based access, device registration/revocation,
and offline session behavior. The specification asks for a generated key pair and challenge/response; the chosen Expo
stack's crypto capability is not yet proven.

## Decision

- **Email + password** for MVP; phone is contact data. Phone OTP deferred until an SMS provider is approved.
- **Argon2id** password hashing with maintained parameters.
- Short-lived access JWT (proposed 15 minutes) with `sub`, `session_id`, `device_id`, `org_id`, `iat`, `exp`, `kid`.
- Opaque refresh token, rotated on every use, stored hashed; token-family revocation on reuse.
- Mobile refresh token in SecureStore/Keychain-backed storage; admin refresh token in a Secure, HttpOnly, SameSite
  cookie; access token in memory.
- Device registration: high-entropy installation secret/key in secure storage, server challenge/response, bind to
  session; device list and revoke.
- If reliable asymmetric key generation is unavailable, use an opaque high-entropy secret with challenge-response and
  record the limitation; do not fake a key pair or hardware attestation.
- Admin MFA (TOTP proposed) before production; step-up for high-risk actions.
- Logout revokes session; device revoke invalidates associated refresh tokens.
- Rate-limit auth, reset, and device endpoints; log failures without secrets.

## Alternatives considered

- **Phone OTP first:** better for some users but blocked by provider selection; deferred.
- **Social login:** not required; adds provider risk.
- **Long-lived tokens:** simpler but higher theft impact; rejected.
- **Device MAC/IP identity:** spoofable and privacy-invasive; rejected.

## Consequences

Positive: strong baseline, revocable sessions, device control.

Negative: device crypto spike may force a weaker (but honest) secret model; email delivery depends on an unselected
provider. Pilot onboarding may be admin-assisted.

Security: refresh-token theft is the main risk; rotation/reuse detection and device binding are required. No camera
credentials.

## Validation

- Auth integration tests: login, refresh rotation, reuse detection, logout, revoke, lockout, reset.
- Device challenge/response on real Android and iPhone PWA.
- Cross-tenant and role tests.
- Reconsider crypto model after the Phase 0 spike.

## Approval

No approval recorded. Proposed.
