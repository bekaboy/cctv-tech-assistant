# ADR-0014: PWA Companion Scope and Implementation

- Status: Accepted (owner direction D-006; implementation choice proposed)
- Date: 2026-12-07
- Owner/decision-maker: Product owner/engineering
- Related requirements: PLT-005..007; OD-021
- Related research: mobile platforms note

## Context

iPhone support is required for the pilot, but native iOS is deferred. A PWA can cover viewing, handover, asset lookup,
and maintenance updates, but not native camera/QR/background sync with parity.

## Decision

- Build a **separate React/Vite PWA** under `apps/companion` (proposed over Expo web export).
- Scope: sign-in, job list/detail, handover view, asset lookup by URL/QR, maintenance visit updates, capability notices.
- No native parity claim; no ONVIF/LAN discovery; no background sync promise.
- Same API, tokens, and authorization as the Android app.
- Service worker caches static assets and a bounded job subset; offline updates queue where supported.
- Show explicit `Companion` context and unsupported-action messaging.
- Test on real iPhone Safari: install, update, offline reload, storage pressure, Amharic.

## Alternatives considered

- **Expo web export:** one codebase but less control over service worker/offline behavior; remains an option if the
  spike shows parity.
- **Native iOS now:** blocked; rejected for current phase.
- **No iPhone support:** rejects a customer segment; rejected.

## Consequences

Positive: practical iPhone path; reuses API/design tokens; no Apple account dependency.

Negative: second web app; browser limitations; support burden for capability differences.

Security: same auth/tenant rules; no credentials; cache contains job data and needs a clear-device/wipe path.

## Validation

- Real iPhone install/auth/view/update test.
- Offline reload and cache eviction test.
- Capability messaging test.
- Compare with Expo web export in a spike before final implementation choice.

## Approval

Owner direction for PWA recorded (D-006). Separate React PWA remains proposed (OD-021).
