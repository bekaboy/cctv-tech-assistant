# Threat Model

**System:** CCTV Technician Assistant (mobile, admin, PWA, API, worker, storage)  
**Status:** Proposed; no implementation or security test evidence exists.  
**Date:** 2026-12-07  
**Method:** Asset/actor/trust-boundary review, STRIDE, abuse cases, control mapping.  
**Related:** architecture §19, API contract §10, ADR-0007/0012/0013/0015/0018/0020.

---

## 1. Scope and assumptions

In scope:

- Android app, PWA companion, admin web, API, worker, PostgreSQL, Redis, object storage, backups, deployment pipeline.
- Customer/site data, job evidence, quotes, test results, assets, equipment catalogue, audit logs.
- Authentication, authorization, sync, file upload/download, reports, admin support access.

Out of scope (current phase):

- Payments, billing, receipts (deferred).
- Native iOS app (deferred).
- Live VMS/recording, Site Agent hardware, AI (deferred).
- Access-control hardware (deferred).
- Customer-owned networks beyond explicitly authorized diagnostics.

Assumptions:

- TLS is enforced; database/Redis/object storage are not publicly exposed.
- No camera/NVR credentials are stored in MVP (proposed).
- Server authorization is authoritative; client checks are UX only.
- Real pilot data is blocked until privacy/legal review.

---

## 2. Assets

| Asset                        | Why it matters                          | Sensitivity |
| ---------------------------- | --------------------------------------- | ----------- |
| Customer/site PII            | Contact, address, access notes          | High        |
| Job evidence                 | Photos, signatures, voice, test results | High        |
| Quotes/money                 | Commercial terms, ETB totals            | High        |
| Designs/coverage             | Safety/quality decisions                | Medium-high |
| Asset register/QR            | Site security inventory                 | High        |
| Account/session/device keys  | Access to tenant data                   | Critical    |
| Audit logs                   | Accountability/dispute                  | High        |
| Equipment catalogue          | Product data/provenance                 | Medium      |
| Backups                      | Full data copy                          | Critical    |
| Secrets (DB/storage/signing) | Full compromise                         | Critical    |
| Admin/support access         | Cross-tenant capability                 | Critical    |

---

## 3. Actors

| Actor                 | Goal                           | Trust                              |
| --------------------- | ------------------------------ | ---------------------------------- |
| Technician            | Do field work quickly/offline  | Authenticated, organization-scoped |
| Supervisor/owner      | Review/approve                 | Elevated within organization       |
| Viewer                | Read-only access               | Limited                            |
| Platform admin        | Operate/support                | Highly privileged, MFA, audited    |
| Customer              | Receive report/accept handover | May have limited portal later      |
| Attacker (external)   | Data/access/fraud              | Untrusted                          |
| Malicious insider     | Data exfiltration/abuse        | Authenticated, high risk           |
| Compromised device    | Access tenant data             | Partially trusted                  |
| Supply-chain attacker | Code/data poisoning            | Untrusted input                    |
| Network attacker      | Intercept/tamper               | Untrusted                          |

---

## 4. Trust boundaries

```
[Android app] --HTTPS--> [Caddy/edge] --> [NestJS API] --> [PostgreSQL]
[PWA] ---------HTTPS-->                   |             --> [Redis]
[Admin] -------HTTPS-->                   |             --> [Object storage]
                                          --> [Worker] --> [PDF/import]
[Equipment data source] --pinned import--> [Staging] --> [Catalogue]
[Backups] --encrypted--> [Off-site storage]
```

Boundaries:

1. Device ↔ edge/API.
2. Admin browser ↔ API (cookie/CSRF).
3. API ↔ database/Redis/storage.
4. Worker ↔ untrusted imported data/PDF templates.
5. Platform admin ↔ tenant data (support grant).
6. Backup ↔ off-site storage.
7. CI/CD ↔ production (deployment credentials).

---

## 5. STRIDE summary

| Threat                     | Example                                                          | Impact                        | Controls                                                                                             |
| -------------------------- | ---------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Spoofing**               | Stolen refresh token; fake device; phishing admin                | Account/tenant takeover       | Argon2id, rotating refresh, reuse detection, device challenge, MFA, origin checks                    |
| **Tampering**              | Modify quote total, test result, coverage snapshot, sync payload | Fraud/wrong handover          | Server recompute, immutable issued versions, append-only evidence, version checks, signatures/hashes |
| **Repudiation**            | Technician denies approval/sign-off                              | Disputes                      | Audit events, actor/time, signatures/acceptance records                                              |
| **Information disclosure** | IDOR/BOLA, public bucket, backup theft, logs/PII                 | Data breach                   | Tenant-scoped repos, 404 foreign IDs, private storage, signed URLs, encryption, redaction            |
| **Denial of service**      | Auth brute force, sync flood, PDF/import abuse                   | Outage/cost                   | Rate limits, queues, payload caps, timeouts, monitoring                                              |
| **Elevation of privilege** | Technician approves own quote; admin support browse              | Fraud/privacy breach          | Role/policy checks, separation of duties, support grants, MFA/step-up                                |
| **SSRF**                   | Import URL fetches internal metadata                             | Cloud compromise              | Allowlist sources, block private/link-local, no arbitrary fetch                                      |
| **Supply chain**           | Malicious dependency/data                                        | Code execution/data poisoning | Pin, scan, SBOM, staging/QA, no upstream script execution                                            |
| **Client-side**            | Rooted device, tampered app, XSS in admin                        | Data exposure                 | OS sandbox, no credentials, CSP/output encoding, app lock evaluation                                 |
| **Insider**                | Support browses jobs, exports data                               | Privacy breach                | Least privilege, scoped grants, audit, customer-visible access                                       |

---

## 6. Key abuse cases and controls

### 6.1 Cross-tenant access (IDOR/BOLA)

**Abuse:** change `jobId`/`organizationId` in a request to read another tenant's job, file, asset, or report.

**Controls:**

- Resolve actor/organization from session, never trust client `organizationId`.
- Every repository query scoped by `organization_id`.
- Resource load checks tenant before returning; foreign IDs return 404.
- Authorization policy per action (`job.read`, `quote.issue`, etc.).
- Integration tests for every resource type; direct API calls, not just hidden UI.
- Audit denied attempts (without leaking existence).

### 6.2 Quote/money tampering

**Abuse:** client submits a changed line total or total; offline replay changes an issued quote.

**Controls:**

- Server recalculates totals from lines using integer minor units.
- Issued quote versions immutable; edits create a new version.
- `baseVersion` conflict; no blind overwrite.
- Idempotency/replay; audit.
- Tests for rounding, tax state, zero/negative quantities.

### 6.3 Evidence/test tampering

**Abuse:** delete a failed test, alter a measurement, replace a photo, fake sign-off.

**Controls:**

- Append-only test results/evidence; retests create new rows.
- File hash/dedupe; audit file links.
- Sign-off requires role and gate; exceptions require reason/approver.
- No hard delete of evidence under policy.
- Server timestamps; client time is metadata.

### 6.4 Stolen device

**Abuse:** attacker opens the app and reads cached jobs/photos; extracts tokens.

**Controls:**

- OS sandbox; SecureStore for tokens; no camera credentials.
- Evaluate SQLCipher/app lock (ADR-0012).
- Remote device revoke; short access token; refresh rotation.
- Local retention/purge policy; redact logs/crash reports.
- Do not claim encryption that is not proven.

### 6.5 Malicious file upload

**Abuse:** upload malware/HTML/SVG/zip bomb; trick a user into opening it; exhaust storage.

**Controls:**

- Presign with type/size limits; content-type sniffing.
- Private storage; safe `Content-Disposition`/`X-Content-Type-Options`.
- Malware scanning where available; quarantine unknown files.
- Image re-encode/compress for display; strip EXIF by default.
- Per-tenant quotas/rate limits; storage alerts.

### 6.6 QR/deep-link abuse

**Abuse:** guess QR tokens; use a deep link to access a job/asset without auth.

**Controls:**

- Opaque high-entropy tokens; authorization check on resolve.
- No secrets in QR; rate limit; audit.
- Deep links require auth/org authorization.
- Revocable/rotatable tokens where needed.

### 6.7 Admin CSRF/XSS/account takeover

**Abuse:** steal admin session; inject script via imported data; trick admin into destructive action.

**Controls:**

- Admin refresh token HttpOnly/Secure/SameSite; CSRF/Origin checks.
- Access token in memory; short-lived.
- CSP; output encoding; no arbitrary HTML from imports.
- MFA/step-up; least privilege; destructive confirmation/reason.
- Dependency scanning; security headers.

### 6.8 Equipment import poisoning

**Abuse:** upstream data contains malicious strings, wrong specs, or a compromised release.

**Controls:**

- Pin commit/tag/checksum; fetch over HTTPS.
- Treat as untrusted; schema/size/string validation.
- Escape display; no HTML; no script execution.
- Staging/quarantine/curator review; atomic publish/rollback.
- Provenance and source URLs; no auto-compatibility claims.

### 6.9 PDF/report injection

**Abuse:** user content injects HTML/JS or exfiltrates internal data into a customer PDF.

**Controls:**

- Server-owned templates; no arbitrary customer HTML.
- Escape all fields; allowlist report snapshot fields.
- Exclude cost/credentials by construction.
- Isolate renderer; no network access from template.
- Store privately; signed download; hash/source versions.

### 6.10 Sync replay/conflict abuse

**Abuse:** replay an old operation to duplicate assets/quotes; force a conflict to bypass a gate.

**Controls:**

- `opId` idempotency; processed operation table.
- Version checks; dependency ordering.
- High-risk operations require online review.
- Conflicts manual; no last-write-wins for money/gates/evidence.
- Audit and tests for duplicate/replay/conflict.

### 6.11 SSRF via imports/integrations

**Abuse:** submit a URL that fetches cloud metadata/internal services.

**Controls:**

- No arbitrary URL fetch from user input.
- Allowlist import sources; block private/link-local/metadata ranges.
- Fetch in a restricted worker; no credentials in the fetch environment.
- Validate redirects and DNS rebinding.

### 6.12 Backup theft

**Abuse:** attacker accesses off-site backup and reads all tenant data.

**Controls:**

- Encrypted backups; separate account/region; least privilege.
- Key custody/rotation; access audit.
- Restore drill; no production data in local/CI.
- Retention/deletion policy.

### 6.13 Insider/support abuse

**Abuse:** platform admin browses customer jobs without consent.

**Controls:**

- No default browse; scoped/time-bound support grant; reason/ticket.
- Customer-visible access log; audit; MFA/step-up.
- Break-glass with second approver/post-review.
- Least privilege; separation of duties.

### 6.14 Supply-chain compromise

**Abuse:** malicious npm package, GitHub action, container image, or font.

**Controls:**

- Pin versions/digests; lockfile; SBOM.
- Dependency/licence/secret scanning.
- Trusted registries; no install scripts without review.
- CI least privilege/OIDC; signed artifacts where feasible.
- Review upstream scripts; never run them in production.

---

## 7. Control-to-test map

| Control              | Test                                                     |
| -------------------- | -------------------------------------------------------- |
| Tenant isolation     | Cross-tenant requests for every resource → 404           |
| Role policy          | Matrix tests for each protected action                   |
| Refresh rotation     | Reuse detection/revocation                               |
| Device binding       | Challenge/response; revoked device denied                |
| Quote totals         | Server recompute/rounding/immutability                   |
| Stage gates          | Legal/illegal transitions; exceptions                    |
| Evidence append-only | Delete/update attempts rejected                          |
| File upload          | Oversize/wrong type/malicious name/unauthorized download |
| Sync replay          | Duplicate op returns original; no duplicate effect       |
| Sync conflict        | 409 both versions; manual resolution                     |
| Rate limits          | 429/Retry-After under load                               |
| SSRF                 | Private/link-local URLs rejected                         |
| PDF injection        | HTML/JS/field injection escaped; cost absent             |
| Admin CSRF/XSS       | Origin/CSRF/CSP tests                                    |
| Backup               | Restore drill; encryption/access review                  |
| Support access       | Grant/expiry/audit/customer visibility                   |
| Equipment import     | Malformed/poisoned record quarantined                    |
| Design scan          | UI scan/PROOF on changed screens                         |

---

## 8. Accepted risks (current phase)

| Risk                            | Acceptance          | Mitigation                                    |
| ------------------------------- | ------------------- | --------------------------------------------- |
| No native iOS                   | Owner decision      | PWA companion; explicit limits                |
| No payments                     | Owner decision      | Entitlement seam only                         |
| Single pilot VM                 | Pilot only          | Backups, monitoring, production gate          |
| SQLite not encrypted by default | Pending spike       | No credentials; app lock/SQLCipher evaluation |
| No camera credential vault      | Proposed scope      | Manual handover outside app                   |
| No malware scanner selected     | Pending             | Type/size/private storage; quarantine         |
| No pen test yet                 | Pre-production gate | Schedule before paid launch                   |

Accepted risks must be reviewed at each phase gate; they are not permanent waivers.

---

## 9. Open items

- Full STRIDE per endpoint/module.
- Abuse-case tests implementation.
- SQLCipher/app-lock decision.
- Malware scanning provider.
- Penetration test scope/timing.
- Support-access workflow/privacy review.
- Incident response/breach notification procedure.
- Supply-chain signing/SBOM tooling.

**Status:** Proposed threat model. No security test or review has been completed.
