# ADR-0016: Android Direct Distribution and Release Policy

- Status: Accepted (owner direction D-005; operational details proposed)
- Date: 2026-12-07
- Owner/decision-maker: Product owner/engineering
- Related requirements: PLT-001..003, PLT-010..011; OD-008, OD-019
- Related research: Expo EAS/internal distribution; mobile platforms note

## Context

The pilot needs an installable Android app without assuming Google Play merchant/paid-app availability. Direct APK
distribution is viable but requires signing, update, checksum, and abuse controls.

## Decision

- Primary channel: **signed direct APK** from controlled HTTPS storage.
- Build profiles: development, preview, production; protected keystore; certificate fingerprint recorded.
- Release metadata: version code/name, runtime version, SHA-256, release notes, minimum supported version, rollback
  version.
- In-app update prompt verifies a signed manifest; no silent auto-install.
- Expo Updates for JS-only fixes within a compatible runtime; native changes require a new APK.
- Server enforces minimum supported version.
- Google Play is optional later; no Play listing/billing assumption now.
- Release records include commit, artifact hash, migration set, approver.
- No release claim without a real successful build/install.

## Alternatives considered

- **Google Play first:** store review/merchant uncertainty; deferred.
- **Web-only:** loses native field capabilities; rejected.
- **Enterprise MDM:** possible later; not needed for pilot.

## Consequences

Positive: direct control, fast pilot updates, no store dependency.

Negative: users must sideload; signing-key custody; malware/abuse reputation; update UX.

Security: protect keystore, verify downloads, publish checksums, monitor for tampered builds, revoke compromised keys
with a migration plan.

## Validation

- Signed APK clean install/update/rollback on real devices.
- Checksum/manifest verification.
- Minimum-version enforcement.
- Reconsider Play if distribution/policy/billing become favorable.

## Approval

Owner direction recorded (D-005). Formal approval signature/date not recorded.
