# Research Register and Protocol

**Status:** Initial register. Not release evidence.  
**Date:** 2026-12-07

This directory holds source-backed research for product, architecture, platform, payment, integration, and compliance
decisions. It is deliberately separate from requirements and marketing copy.

## 1. Evidence standard

Every research note must record:

- The question being answered.
- Source title and publisher.
- Exact URL.
- Date accessed.
- Version, edition, or provider environment where relevant.
- The conclusion actually supported by the source.
- Uncertainty, regional limitations, and what must be re-checked.
- The requirement/ADR affected.

Rules:

1. Prefer official vendor documentation, standards bodies, and official repositories.
2. Do not treat a blog, generated summary, reseller page, or search snippet as authority.
3. Do not infer that a payment method is enabled for a merchant because a provider lists it.
4. Do not infer app-store permission from a technical build capability.
5. Do not reproduce paid standards; record the reference and review requirements.
6. Do not put customer data, credentials, receipts, or production secrets in research notes.
7. Re-verify time-sensitive claims before implementation and release.
8. Label every conclusion as **verified**, **reported**, **uncertain**, or **blocked**.

## 2. Source register

| Area                      | Source                                                        | URL                                                                             | Used for                                            | Status                                                                        |
| ------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------- |
| Mobile framework          | Expo documentation                                            | https://docs.expo.dev/                                                          | SDK, Router, EAS, SQLite, SecureStore, localization | Reported; version-pin in Phase 0                                              |
| Mobile framework          | React Native documentation                                    | https://reactnative.dev/docs/getting-started                                    | Native runtime and platform behavior                | Reported                                                                      |
| Backend                   | NestJS documentation                                          | https://docs.nestjs.com/                                                        | Modules, DI, guards, validation, OpenAPI, testing   | Reported                                                                      |
| Database                  | PostgreSQL 18 documentation                                   | https://www.postgresql.org/docs/18/                                             | Schema, constraints, indexes, transactions          | Reported                                                                      |
| ORM                       | Prisma documentation                                          | https://www.prisma.io/docs                                                      | Schema, migrations, client behavior                 | Reported; PostgreSQL 18 compatibility to test                                 |
| Android distribution      | Expo EAS Build / internal distribution                        | https://docs.expo.dev/build/introduction/                                       | Signed APK/build profiles                           | Reported                                                                      |
| Android policy            | Google Play policy center                                     | https://play.google.com/about/developer-content-policy/                         | Store policy questions                              | To re-verify when Play is considered                                          |
| Apple policy/distribution | App Store Review Guidelines                                   | https://developer.apple.com/app-store/review/guidelines/                        | Native iOS and purchase-policy gate                 | Deferred; legal review required                                               |
| Apple distribution        | Expo TestFlight guide                                         | https://docs.expo.dev/submit/testflight/                                        | Future TestFlight path                              | Deferred                                                                      |
| Payments                  | Ethio telecom Telebirr developer portal                       | https://developer.ethiotelecom.et/                                              | Telebirr merchant/API onboarding                    | Deferred; no merchant access                                                  |
| Payments                  | Chapa API v2 documentation                                    | https://docs.chapa.global/                                                      | Future gateway adapter                              | Deferred; merchant enablement unconfirmed                                     |
| Hosting                   | Oracle Cloud Free Tier                                        | https://www.oracle.com/cloud/free/                                              | Pilot hosting constraints                           | Reported; re-verify quotas/region                                             |
| Equipment data            | CCTV camera database                                          | https://github.com/ch-bas/cctv-camera-database                                  | Catalogue source                                    | CC0 data per `LICENSE`; GitHub `NOASSERTION`; pin v2.38.0; re-check at import |
| OCR                       | Google ML Kit text recognition                                | https://developers.google.com/ml-kit/vision/text-recognition/v2                 | Supported scripts                                   | Reported; no Ethiopic claim                                                   |
| Security                  | OWASP ASVS                                                    | https://owasp.org/www-project-application-security-verification-standard/       | Security verification target                        | Version/scope to confirm                                                      |
| API security              | OWASP API Security Top 10                                     | https://owasp.org/API-Security/                                                 | API threat review                                   | Reported                                                                      |
| Accessibility             | WCAG 2.2                                                      | https://www.w3.org/TR/WCAG22/                                                   | Web/admin accessibility                             | Reported                                                                      |
| Agent security            | MCP security best practices                                   | https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices | Tool/MCP safety                                     | Reported                                                                      |
| Standards                 | IEC 62676-4                                                   | https://webstore.iec.ch/                                                        | Video surveillance coverage levels                  | Edition, licensing, and definitions must be verified                          |
| Law                       | Ethiopian Personal Data Protection Proclamation No. 1321/2024 | Official gazette/legal source required                                          | Privacy, data residency, breach handling            | Blocked pending qualified legal review                                        |
| Repositories              | `ch-bas/cctv-camera-database`                                 | https://github.com/ch-bas/cctv-camera-database                                  | Camera/NVR/RTSP data                                | CC0 data per `LICENSE`; GitHub `NOASSERTION`; trademarks remain; pin v2.38.0  |
| Repositories              | `agsh/onvif`                                                  | https://github.com/agsh/onvif                                                   | Future ONVIF client                                 | MIT; Phase 3 candidate                                                        |
| Repositories              | NetBox / device-type library                                  | https://github.com/netbox-community/netbox                                      | Site/network documentation                          | Apache-2.0 / CC0; Phase 3                                                     |
| Repositories              | WatermelonDB / PowerSync                                      | https://github.com/Nozbe/WatermelonDB                                           | Offline DB alternatives                             | MIT/Apache-2.0; rejected for MVP                                              |
| Repositories              | Snipe-IT / DocuSeal / InvoiceNinja                            | https://github.com/grokability/snipe-it                                         | Asset/signature/quote patterns                      | AGPL-3.0 / AGPL-3.0 / ELv2; reference only                                    |
| Repositories              | OSDP / Leosac / Aporta                                        | https://github.com/osdp-dev/libosdp                                             | Access-control references                           | Apache-2.0 / AGPL-3.0 / EPL-2.0; deferred                                     |
| PDF/fonts                 | Noto Sans Ethiopic                                            | https://fonts.google.com/noto/specimen/Noto+Sans+Ethiopic                       | Amharic UI/PDF                                      | OFL-1.1; verify exact file/version                                            |
| PDF/fonts                 | Abyssinica SIL                                                | https://software.sil.org/abyssinica/                                            | Ethiopic alternative                                | OFL-1.1; verify coverage/metrics                                              |
| PDF engine                | Playwright PDF options                                        | https://playwright.dev/docs/api/class-page#page-pdf                             | Tagged/outline PDF                                  | Reported; spike required                                                      |
| PDF engine                | `@react-pdf/renderer`                                         | https://react-pdf.org/                                                          | Node PDF alternative                                | MIT; Ethiopic shaping unproven                                                |
| PDF engine                | `pdf-lib`                                                     | https://pdf-lib.js.org/                                                         | PDF utility                                         | MIT; not a layout engine                                                      |

The table is not a bibliography of every claim. Topic-specific notes add exact pages, versions, and conclusions where
lawful. See the dated notes in this directory.

## 3. Preliminary findings

These are working conclusions, not release approvals.

| Topic                | Initial finding                                                                                                                                                     | Confidence | Action                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------- |
| Expo stack           | Current Expo/React Native/Router versions are compatible on paper with the target architecture; native modules and libraries still need compatibility checks.       | Reported   | Pin versions; run a clean Android build/spike       |
| Offline              | Expo SQLite provides local storage but not a complete sync/conflict system; outbox and conflict handling are our responsibility.                                    | Reported   | Build sync test vectors before UI work              |
| Local encryption     | Expo SQLite does not by itself provide a full encrypted database guarantee.                                                                                         | Reported   | Security spike; no credentials in MVP               |
| Android distribution | A signed direct APK is technically viable; update/signing/security operations must be designed. Play paid-app/merchant availability is not assumed.                 | Reported   | Verify Play status only if considered               |
| Apple/iOS            | Native iOS distribution and digital purchase rules require Apple account, review, and policy/legal analysis; the PWA companion avoids claiming native availability. | Reported   | Defer native iOS; no purchase UI                    |
| Oracle Free Tier     | No Ethiopia region; nearest researched region is Johannesburg. Free-tier resources are limited, home-region-bound, subject to idle reclamation, and have no SLA.    | Reported   | Pilot-only gate; verify account quotas              |
| Equipment data       | The upstream repository provides a broad camera/NVR dataset with source metadata; licence/schema/counts must be verified at a pinned version.                       | Reported   | Import staging/provenance spike                     |
| DORI/IEC             | DORI 2014 and IEC 62676-4:2025 use different level structures; values must be sourced, versioned, and licensed for display.                                         | Reported   | Standards review; do not ship unverified thresholds |
| OCR                  | ML Kit text recognition does not support Ethiopic script in its documented language set.                                                                            | Reported   | No Amharic OCR claim; manual fallback               |
| Amharic speech       | Cloud/fine-tuned ASR may be possible but accuracy is not assured; voice notes remain useful without transcription.                                                  | Uncertain  | Deferred; evaluate only with consent                |
| PDF/Ethiopic         | Ethiopic shaping/embedding in server PDFs is feasible in principle but engine-specific; must be proven.                                                             | Uncertain  | Release-blocking spike                              |
| iOS LAN discovery    | Native local-network/multicast behavior has platform entitlements and limitations; PWA cannot promise ONVIF discovery.                                              | Reported   | Defer Site Agent/native discovery                   |
| Payments             | Telebirr/CBE/Chapa routes and merchant enablement are not interchangeable or confirmed. Manual verification cannot rely on a screenshot alone.                      | Uncertain  | Deferred; separate ADR/provider evidence            |
| Privacy              | Ethiopian PDP and cross-border transfer obligations require counsel; Oracle Johannesburg is not a compliance conclusion.                                            | Uncertain  | Legal review before pilot/production                |

## 4. Time-sensitive claims to re-check

- Current Expo SDK and package compatibility.
- Current NestJS/Prisma/PostgreSQL versions and Node support.
- Google Play developer/merchant availability for Ethiopia.
- Apple Developer/App Store storefront and purchase rules.
- Telebirr merchant onboarding, APIs, signatures, fees, settlement, refunds.
- Exact CBE route (bank transfer vs CBEBirr vs direct merchant API).
- Chapa API version, enabled methods, webhook signature, settlement.
- Oracle Always Free region, quota, idle policy, storage, egress, SLA.
- Upstream equipment dataset licence, schema, commit, counts.
- DORI/IEC edition, definitions, licensing.
- Ethiopian privacy/data-protection requirements and regulator guidance.
- ML Kit script support and any new on-device OCR option.
- Expo/PWA capabilities on current iOS Safari.

## 5. Topic notes

| Note                                                           | Topic                                                                                                                      | Status                                       |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| [Repository survey](2026-12-07-repository-survey.md)           | Licence/adoption matrix for equipment, sync, asset, signature, quote, access-control, coverage, PDF, and font repositories | Written; facts verified 2026-12-07           |
| [Equipment intelligence](2026-12-07-equipment-intelligence.md) | `ch-bas` schema, pinned import, parsing/quarantine, provenance, compatibility evidence                                     | Written; counts must be recomputed at import |
| [PDF and Ethiopic](2026-12-07-pdf-and-ethiopic.md)             | Engine candidates, Ethiopic shaping, font licensing, acceptance tests                                                      | Written; spike required                      |
| [Mobile platforms](2026-12-07-mobile-platforms.md)             | Android capabilities, direct APK, iPhone PWA limits, native iOS deferral                                                   | Written; real-device tests required          |
| [Hosting: Oracle](2026-12-07-hosting-oracle.md)                | Always Free constraints, pilot topology, production gate                                                                   | Written; re-verify tenancy/quota             |
| [Privacy: Ethiopia](2026-12-07-privacy-ethiopia.md)            | Data map, consent, retention, cross-border transfer, counsel questions                                                     | Written; legal review blocked                |
| [Payments deferred](2026-12-07-payments-deferred.md)           | Deferred scope, future entitlement/payment seams, fraud controls                                                           | Written; no provider approval                |
| [Coverage standards](2026-12-07-coverage-standards.md)         | DORI 2014 vs IEC 62676-4:2025, formula/result states, licensing gate                                                       | Written; licensed-source review required     |
| [Integrations](2026-12-07-integrations.md)                     | ONVIF/RTSP, NetBox, VMS, access-control boundaries                                                                         | Written; no integration approved             |
| [Agent tooling](2026-12-07-agent-tooling.md)                   | Skills/MCP safety, least privilege, design-taste enforcement, verification contract                                        | Written; no tool installed                   |

Each note is dated and linked from the decision it supports. A research note that cannot be traced to a decision is
optional; a decision that cannot be traced to evidence is not approved.
