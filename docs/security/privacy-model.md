# Privacy Model

**Status:** Proposed; blocked by qualified Ethiopian legal review. Not legal advice.  
**Date:** 2026-12-07  
**Related:** privacy research note, ADR-0015, threat model, architecture §19.3.

---

## 1. Principles

1. **Minimize** — collect only what the job needs.
2. **Purpose** — every data class has a stated use.
3. **Consent/notice** — where required, before photos/signatures/voice/location.
4. **Access** — organization-scoped; no platform-wide browse by default.
5. **Retention** — defined schedule; legal hold for disputes.
6. **Redaction** — customer reports exclude internal cost/credentials/unnecessary identifiers.
7. **Security** — encryption in transit, private storage, least privilege, audit.
8. **Transparency** — export/delete request path; processor list; pilot notice.
9. **Accountability** — audit, DPA, incident process.
10. **No overclaim** — no "compliant" claim until counsel confirms.

---

## 2. Roles

| Role                  | Description                                                         |
| --------------------- | ------------------------------------------------------------------- |
| Data subject          | Customer, contact, technician, or person depicted in evidence       |
| Organization (tenant) | Controls its customer/job data; likely controller for customer data |
| Platform              | Processes data on behalf of organizations; likely processor         |
| Sub-processors        | Hosting, object storage, email/SMS, error tracking, backups         |
| Platform admin        | Support/operations; scoped access only                              |

The controller/processor characterization must be confirmed by counsel; this is a working model, not a legal conclusion.

---

## 3. Data map

| Data class       | Examples                                    | Purpose                    | Lawful-basis question        | Retention            |
| ---------------- | ------------------------------------------- | -------------------------- | ---------------------------- | -------------------- |
| Account          | Name, email, phone, role                    | Auth/team access           | Contract/legitimate interest | Account life + legal |
| Organization     | Company name, address, tax ID               | Tenancy/quotes             | Contract                     | Relationship + legal |
| Customer/site    | Contact, address, access notes, GPS         | Survey/install             | Contract/consent             | Relationship + legal |
| Evidence         | Photos, sketch, voice, signature            | Design/commission/handover | Consent/contract             | Job retention + hold |
| Design/quote     | Camera positions, coverage, BOM, ETB totals | Service delivery           | Contract                     | Contract/dispute     |
| Test/asset       | Measurements, serials, IPs, QR              | Commission/maintenance     | Contract/legitimate interest | Asset life           |
| Device/session   | Device name, app version, IP risk metadata  | Security/support           | Legitimate interest          | Short ops window     |
| Audit            | Actor/action/time                           | Accountability             | Legal/legitimate interest    | Policy/legal         |
| Payment (future) | Provider ref, amount                        | Billing                    | Contract/legal               | Statutory            |

No camera/NVR credentials are stored in MVP.

---

## 4. Notice and consent

- Pilot privacy notice in Amharic and English, reviewed by counsel and a fluent reviewer.
- Explain: what is collected, why, where stored, who can see it, how long, how to request access/deletion, how to
  complain.
- Capture consent where required (photos/signatures/voice/location), with version/timestamp.
- Site notice for premises where photos may capture bystanders, if counsel requires.
- Consent is not a substitute for another lawful basis; counsel decides.
- Withdrawal path: stop future collection; retain what law/contract requires; document.

---

## 5. Access and authorization

- Tenant-scoped data access; deny by default.
- Roles: owner/admin/supervisor/technician/viewer.
- Platform support access: scoped, time-bound, reasoned, audited, customer-visible.
- No default platform-wide job browse.
- No impersonation without explicit consent/audit.
- Admin MFA/step-up.
- File access via short-lived signed URLs after authorization.
- QR tokens are opaque and authorized; no secrets.

---

## 6. Retention and deletion

- Define periods by data class with counsel (OD-016).
- Legal hold for disputes/claims.
- Evidence linked to a signed handover may need longer retention.
- Deletion request path: verify identity/authority; delete/export what is permitted; document exceptions.
- Backups follow retention; deletion from backups is handled per policy (not instantaneous).
- Audit records may need longer retention.
- Do not promise immediate deletion if legal retention applies.

---

## 7. Export and portability

- Organization can export its jobs/customers/assets/reports in a documented format.
- Export is authorized, audited, rate-limited, and encrypted in transit.
- Customer-facing reports are a separate, redacted view.
- No export of other tenants' data, credentials, or internal cost.

---

## 8. Processors and cross-border transfer

Potential sub-processors:

- Cloud hosting (Oracle pilot).
- Object storage (OCI or other).
- Email/SMS provider (not selected).
- Error tracking (not selected).
- Backup storage.
- PDF/render worker (self-hosted).
- Future payment provider (deferred).

Requirements:

- Processor terms/DPA.
- Security assessment.
- Cross-border transfer assessment.
- Data minimization/retention.
- Breach notification obligations.
- Sub-processor list and change notice.
- No sale of data; no ad tech.

Oracle Johannesburg is a hosting location, not a compliance conclusion.

---

## 9. Security controls linked to privacy

| Control                       | Privacy purpose                    |
| ----------------------------- | ---------------------------------- |
| Tenant isolation              | Prevent cross-customer exposure    |
| Role-based access             | Need-to-know                       |
| Private storage/signed URLs   | Prevent public evidence            |
| Encryption in transit/backups | Confidentiality                    |
| Audit                         | Accountability/access transparency |
| Redaction                     | Minimize report exposure           |
| EXIF stripping                | Avoid unnecessary location data    |
| Retention/deletion            | Storage limitation                 |
| Support grants                | Insider access control             |
| Incident response             | Breach handling                    |
| No credentials                | Reduce severe harm                 |

---

## 10. Incident and breach

- Detect/contain/assess/notify per counsel-approved procedure.
- Preserve evidence; do not destroy logs.
- Notify affected organizations and regulator within required timelines.
- Provide facts, not speculation; no fake "no breach" claim.
- Post-incident review and control changes.

Exact timelines/regulator contacts require legal review.

---

## 11. Pilot privacy package

- [ ] Data map/data-flow diagram.
- [ ] Privacy notice (am/en), counsel-reviewed.
- [ ] Consent copy for photos/signatures/voice/location.
- [ ] Retention/deletion schedule.
- [ ] Processor list/contracts.
- [ ] Cross-border assessment.
- [ ] Access matrix/support policy.
- [ ] Breach procedure.
- [ ] Data-subject request procedure.
- [ ] Security controls/incident contacts.
- [ ] Pilot customer agreement/DPA.

No real customer data until this is reviewed for pilot scope.

---

## 12. Open legal questions

1. Commencement/obligations under Proclamation No. 1321/2024.
2. Registration/notification duties.
3. Controller/processor characterization.
4. Lawful basis for customer/site/evidence data.
5. Consent requirements for photos/signatures/voice/location/bystanders.
6. Cross-border transfer rules/safeguards.
7. Retention periods by data class.
8. Breach notification timing/regulator.
9. Data-subject rights/exceptions.
10. Processor agreement requirements.
11. Sector-specific CCTV/security requirements.
12. Tax/records retention vs deletion.

**Status:** Blocked pending counsel. No compliance claim.
