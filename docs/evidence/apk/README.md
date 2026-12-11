# Android APK evidence

## Build 8 — first signed APK

| Field                | Value                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------- |
| EAS build            | `40ae15cc-f6d0-4c61-a49d-7bfa8f90b7a8`                                                                              |
| Result               | `FINISHED`                                                                                                          |
| Build profile        | `production`                                                                                                        |
| Distribution         | Internal                                                                                                            |
| App version          | `0.0.0`                                                                                                             |
| Version code         | `10`                                                                                                                |
| Git commit           | `4db2bb8f494cfa9b5b6b9e76a63c179eee492d80`                                                                          |
| Build page           | <https://expo.dev/accounts/paradox_beki/projects/cctv-tech-assistant/builds/40ae15cc-f6d0-4c61-a49d-7bfa8f90b7a8>   |
| File name            | `cctv-tech-assistant-v10.apk`                                                                                       |
| Size                 | 80,641,481 bytes (76.9 MiB)                                                                                         |
| SHA-256              | `4a536c2ddf6923f63faa8522612d11ceaa0f926de7f4fe00c92c71e23b1e644a`                                                  |
| Certificate          | RSA-2048, SHA-256 `38:AD:7B:93:3F:68:9A:23:8A:BA:2C:45:3D:7B:72:77:A2:E5:8C:20:63:97:E9:81:22:50:EA:90:04:79:16:AB` |
| Certificate validity | 2026-12-08 to 2054-04-25                                                                                            |
| APK signature block  | Present; `apksigner` v1 and v2 verification passed                                                                  |

The APK is not committed to Git. The working copy is stored outside the repository at
`~/.local/share/cctv-tech-assistant/artifacts/android/v10/`, with a `SHA256SUMS` file.

## What this proves

- The EAS production profile can generate an Android APK from this monorepo.
- The APK is signed with the Expo-managed Android keystore configured for the project.
- The artifact is reproducible by build ID and its bytes are fingerprinted.
- Android build-tools 34 verifies the signature with APK Signature Scheme v1 and v2.
- `aapt` reads package `com.cctvtech.assistant`, versionCode 10, minSdk 23, targetSdk 34.

## What this does not prove

| Check                                      | Status                                               |
| ------------------------------------------ | ---------------------------------------------------- |
| `apksigner verify`                         | **Passed** — v1 and v2 verified; one RSA-2048 signer |
| Installed on emulator                      | Pending                                              |
| Installed on a physical device             | Not attempted                                        |
| Lead creation and Lead → Survey at runtime | Not verified on Android                              |
| SQLite persistence across app restart      | Not verified on Android                              |
| Offline behaviour                          | Not verified on Android                              |
| Amharic rendering on Android               | Not verified on Android                              |
| Store readiness                            | Not applicable — internal pilot artifact only        |

## Signing custody

The build uses Expo-managed credentials (`Build Credentials b0LpsfThUn (default)`). The keystore is held by EAS under
the project owner's account. Export, backup, and custody procedures are still open under `OD-019`; this artifact must
not be treated as a store-release key.

## Reproduce

```bash
cd apps/mobile
eas build:download --build-id 40ae15cc-f6d0-4c61-a49d-7bfa8f90b7a8 --non-interactive
sha256sum <downloaded-apk>
```
