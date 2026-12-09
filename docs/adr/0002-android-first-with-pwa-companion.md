# ADR-0002: Android-First App with iPhone PWA Companion

- Status: Accepted (owner direction recorded 2026-12-07; formal signature pending)
- Date: 2026-12-07
- Owner/decision-maker: Product owner (name not recorded)
- Related requirements: PLT-001..011; D-004..D-007; C-001
- Related research: mobile platforms note; Expo/Apple/Google docs

## Context

The master specification treats native Android and iOS as equal first-class targets. The owner has chosen Android as the
primary field client and an iPhone PWA companion for the pilot. Native iOS requires macOS/Xcode or EAS, an Apple
Developer account, store review, and payment-policy analysis; none is available now.

## Decision

1. Build the full field workflow as an Expo/React Native **Android** app.
2. Ship a **PWA companion** for iPhone: job viewing, handover, asset lookup, maintenance updates, and limited capture.
3. **Defer native iOS.** Do not claim TestFlight, App Store, or native parity.
4. Record the specification conflict (C-001) explicitly; revisit with a new ADR when Apple distribution/payment policy
   is resolved.

## Alternatives considered

- **Native iOS now:** best parity but blocked by accounts, build host, and policy; rejected for current phase.
- **Expo web export as the companion:** less control over offline/service-worker behavior; separate React PWA proposed
  (OD-021).
- **No iPhone support:** loses a real customer segment; rejected.

## Consequences

Positive: one strong field client; faster pilot; avoids unapproved store/payment risk.

Negative: iPhone users get a reduced experience; two web/mobile code paths; PWA capability messaging is required.

Security: PWA has a different threat surface; no camera credentials; same auth/authorization rules.

## Validation

- Real Android device completes the hero flow offline.
- Real iPhone installs the PWA, authenticates, views a job, and updates a maintenance visit.
- Capability notices are accurate; no unsupported action is shown as available.
- Reconsider when Apple account/build/policy gates are cleared.

## Approval

Owner direction recorded in the decision log (D-004..D-007). Formal approval signature/date not recorded.
