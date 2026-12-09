# Mobile Platforms and Distribution

**Question:** What can Android, the iPhone PWA companion, and a future native iOS app actually do, and where must the
product state a limitation instead of promising parity?

**Date accessed:** 2026-12-07  
**Status:** Reported; requires real-device spikes.  
**Related:** PLT-001..011, D-004..D-007, ADR-0002, ADR-0014, ADR-0016.

---

## 1. Current direction

| Platform    | Current decision                                            | Consequence                                                                                 |
| ----------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Android     | Primary native client: Expo/React Native, signed direct APK | Full field workflow, camera, SQLite, secure storage, QR                                     |
| iPhone      | PWA companion for pilot                                     | Job viewing, handover, asset lookup, maintenance updates; no native parity claim            |
| Native iOS  | Deferred                                                    | Requires macOS/Xcode or EAS, Apple Developer account, store review, payment-policy analysis |
| Google Play | Optional later                                              | Direct APK is the pilot channel; Play policy/merchant status not assumed                    |

This differs from the master specification's equal-native-platform stance. The conflict is recorded as C-001; it is a
scope decision, not a silent claim that the PWA equals native iOS.

---

## 2. Android

### 2.1 Capabilities

- Camera capture and QR/barcode scanning through Expo modules.
- SQLite for local job data and outbox.
- SecureStore/Keychain-backed storage for tokens and device secrets.
- File system access for photos, PDFs, and exports.
- Local notifications and background upload within platform limits.
- Direct APK installation from an approved source after the user enables installation from that source.

### 2.2 Distribution

- Build profiles: development, preview, production.
- Signed APK with a protected keystore; record certificate fingerprint.
- Release metadata: version code/name, runtime version, SHA-256, release notes, minimum supported version, rollback
  version.
- HTTPS download from controlled storage; in-app update prompt verifies a signed manifest; no silent auto-install.
- Expo Updates may deliver JS-only fixes within a compatible runtime; native changes need a new APK.
- Server enforces a minimum supported version.

### 2.3 Risks

- Users may sideload from untrusted sources; provide checksums and clear update instructions.
- Lost signing key blocks updates; establish custody and recovery before release.
- Android background execution is restricted; uploads must be resumable and user-visible.
- Device fragmentation affects camera, fonts, and performance; test on low-end and mid-range devices.
- Direct distribution does not provide Play Protect/store review; malware/abuse controls are our responsibility.

---

## 3. iPhone PWA companion

### 3.1 What it can do

- Install to the home screen from Safari.
- Authenticate and view authorized jobs.
- View handover packs, assets, and maintenance visits.
- Capture limited photos through a file input/camera picker.
- Cache static assets and some data with a service worker.
- Receive web push only where the platform/browser supports it and the user opts in.

### 3.2 What it cannot promise

- Native camera/QR performance or background capture.
- Reliable offline SQLite-scale storage and background sync.
- Native push notification behavior.
- Local network/ONVIF discovery.
- Access to native secure hardware/attestation.
- Full parity with the Android field workflow.

### 3.3 Design rules

- Show a capability notice when an action is unavailable on the PWA.
- Do not hide a disabled action without explanation; say what to use instead.
- Keep the companion scope narrow: view, handover, asset lookup, maintenance update.
- Test on real iPhone Safari, including install, update, offline reload, and storage pressure.
- Do not claim "works offline" unless the tested flow actually does.

---

## 4. Native iOS (deferred)

Prerequisites:

- macOS/Xcode or a verified EAS build pipeline.
- Apple Developer Program account and App Store Connect access.
- App Store review and distribution policy analysis.
- Payment-policy decision if digital subscriptions are sold in the app.
- Real-device testing and a support plan.

No TestFlight, App Store, or native iOS capability is claimed in the current phase.

---

## 5. Cross-platform technical constraints

| Area           | Constraint                                                            | Design response                                                                      |
| -------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Local database | Expo SQLite is not a full sync engine and is not encrypted by default | Explicit outbox, conflict policy, no camera credentials; evaluate SQLCipher/app lock |
| Secure storage | SecureStore is appropriate for small secrets, not a database          | Store tokens/device secrets only; never store bulk evidence there                    |
| Fonts          | Ethiopic shaping varies by platform/engine                            | Bundle Noto Sans Ethiopic; test real devices; no system-font assumption              |
| Camera         | Permissions and image compression differ                              | Request in context; offer gallery/file fallback; compress for upload                 |
| Notifications  | Provider not selected; iOS PWA push is limited                        | In-app status first; email/SMS only after provider approval                          |
| Deep links     | Auth and organization authorization required                          | Opaque tokens; no secrets in URLs; rate-limit QR resolution                          |
| Offline        | Clock skew, termination, storage pressure                             | Durable outbox, server time, resumable uploads, storage warnings                     |
| Updates        | APK vs PWA service worker differ                                      | Release metadata, minimum version, cache busting, rollback                           |

---

## 6. Version and compatibility policy

- API is versioned under `/v1`.
- Mobile sends app version, build, platform, and schema version.
- Server can require a minimum version for security or breaking changes.
- Offline clients receive a clear "update required" state; they do not silently fail.
- Contract changes use expand/contract; no breaking change without a migration path.
- PWA service worker versions are explicit; stale caches are invalidated.

---

## 7. Real-device spike checklist

### Android

- [ ] Clean install of signed APK; update to a new version; rollback.
- [ ] Camera capture, QR scan, photo compression, file upload.
- [ ] Airplane mode: create job, survey, design, quote; kill app; reopen; sync.
- [ ] Secure storage: token persists; logout clears; device revoke.
- [ ] Amharic rendering at 100% and 200% text scale.
- [ ] Low-end device performance and storage pressure.
- [ ] PDF preview/download and share.

### iPhone PWA

- [ ] Add to Home Screen; launch; sign in.
- [ ] Offline reload of a cached job.
- [ ] Handover/asset lookup and maintenance update.
- [ ] Camera/file input and upload.
- [ ] Capability messaging when an action is unsupported.
- [ ] Storage pressure and cache eviction.
- [ ] Amharic rendering.

No capability is marked implemented until the relevant checklist has evidence.

---

## 8. Open decisions

- OD-019: signing custody and update mechanism.
- OD-021: separate React PWA vs Expo web export.
- OD-023: local database encryption/app lock.
- B-003: real devices.
- B-004: Android signing/EAS pipeline.
- Future: native iOS/Apple account/payment policy.

**Research status:** Platform capabilities are reported from official documentation and prior research; real-device
behavior is unverified.
