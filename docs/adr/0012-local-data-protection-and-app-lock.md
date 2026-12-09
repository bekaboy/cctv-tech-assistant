# ADR-0012: Local Data Protection and App Lock

- Status: Proposed; security spike required
- Date: 2026-12-07
- Owner/decision-maker: Security/engineering
- Related requirements: OFF, NFR security; OD-023
- Related research: Expo SQLite/SecureStore; mobile platform notes

## Context

The Android app stores job data, photos, signatures, and possibly customer PII locally. A lost/stolen device could
expose that data. Expo SQLite is not encrypted by default. The product does not store camera/NVR credentials in MVP,
which reduces but does not remove risk.

## Decision (proposed)

- Keep tokens/device secrets in SecureStore/Keychain, not SQLite.
- Do not store camera/NVR credentials.
- Evaluate **SQLCipher** or an equivalent encrypted SQLite approach on a real Android device; if viable, adopt for
  sensitive job data.
- Add an app lock (biometric/device credential) as a user-selectable protection, with a recovery path.
- Minimize local retention: purge synced photos/originals per policy; keep unsynced evidence until acknowledged.
- Redact sensitive metadata in logs/crash reports.
- Remote device revoke invalidates sessions; local cached data follows a documented wipe/lock policy.
- Do not claim encryption/attestation that is not proven.

## Alternatives considered

- **No local encryption:** simplest but weak on device loss; proposed only if SQLCipher is unworkable.
- **Encrypt individual fields:** partial protection, complex queries; not preferred.
- **Server-only storage:** breaks offline field work; rejected.

## Consequences

Positive: reduced device-loss exposure; clearer security posture.

Negative: SQLCipher adds build/key-management complexity; app lock adds UX friction and support cases.

Security: key storage, migration, and backup/exclusion must be designed; encryption does not replace OS sandbox/remote
revoke.

## Validation

- Device-loss scenario: without app lock, what is readable? With lock/encryption, what is protected?
- SQLCipher build/performance test on low-end Android.
- Key rotation/migration and forgot-lock recovery.
- Reconsider after spike evidence.

## Approval

No approval recorded. Proposed; OD-023/B-014 must close.
