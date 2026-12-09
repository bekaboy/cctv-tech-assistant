# Privacy and Data Protection: Ethiopia (Preliminary)

**Question:** What privacy obligations and design constraints must be resolved before pilot data collection, especially
for customer photos, site addresses, signatures, and cross-border hosting?

**Date accessed:** 2026-12-07  
**Status:** **Blocked pending qualified Ethiopian legal review.** This is not legal advice and not a compliance
conclusion.  
**Related:** OD-009, OD-016, B-002, ADR-0015, requirements SRV-011, QTE-009, NFR security/privacy.

---

## 1. Legal baseline (to verify with counsel)

- Ethiopia has a Personal Data Protection Proclamation (No. 1321/2024). Its commencement, implementing regulations,
  regulator guidance, and sector rules must be confirmed from official sources.
- The product will process personal data: names, phone numbers, addresses, photos, signatures, device/session metadata,
  and possibly location/voice.
- Cross-border storage/processing (for example, Oracle Johannesburg) requires a legal assessment, not an assumption that
  "Africa" equals compliance.
- Consent, notice, lawful basis, retention, security, breach handling, data-subject rights, and processor agreements
  must be documented for the pilot scope.
- CCTV footage itself is generally not stored by this product (it is not a VMS), but survey photos and site data can
  still identify people and premises.

**Do not quote a statute section, fine, or registration threshold without counsel.** The note records the issue, not a
legal answer.

---

## 2. Data map (pilot scope)

| Data class       | Examples                                       | Purpose                         | Sensitivity           | Storage                |
| ---------------- | ---------------------------------------------- | ------------------------------- | --------------------- | ---------------------- |
| Account          | Name, email, phone, role                       | Authentication, team access     | Personal              | PostgreSQL             |
| Organization     | Company name, address, tax ID (optional)       | Tenancy, quotes                 | Business/personal     | PostgreSQL             |
| Customer/site    | Contact, address, access notes, GPS (optional) | Survey, installation            | Personal/premises     | PostgreSQL             |
| Evidence         | Photos, sketches, voice notes, signatures      | Design, commissioning, handover | Personal/premises     | Private object storage |
| Job/design       | Camera positions, coverage, BOM, quote         | Service delivery                | Confidential business | PostgreSQL             |
| Test/asset       | Measurements, serials, IPs, QR tokens          | Commissioning, maintenance      | Confidential/security | PostgreSQL             |
| Device/session   | Device name, app version, IP risk metadata     | Security, support               | Personal              | PostgreSQL/logs        |
| Audit            | Actor, action, timestamp                       | Accountability                  | Personal              | Append-only audit      |
| Payment (future) | Provider reference, amount                     | Billing                         | Financial             | Not in current scope   |

No camera/NVR credentials are stored in MVP (proposed D-013).

---

## 3. Design controls

1. **Minimize.** Collect only what the job needs; make optional fields optional.
2. **Purpose.** State why photos, signatures, location, and voice are collected.
3. **Consent/notice.** Capture customer consent where required before photos/signatures; store the notice version.
4. **Access.** Organization-scoped authorization; no platform-wide browse by default.
5. **Retention.** Define schedules by data class; legal hold for disputes; deletion request path.
6. **Export.** Customer/organization export with authorization and audit.
7. **Redaction.** Customer-facing reports exclude internal cost, credentials, and unnecessary serials/IPs.
8. **Location.** Strip EXIF location by default; retain only with consent and purpose.
9. **Voice.** Store audio even if transcription is unavailable; do not send to a third party without consent.
10. **Processors.** Object storage, email/SMS, error tracking, and hosting providers need processor terms and a transfer
    assessment.
11. **Breach.** Document detection, containment, notification, and evidence preservation; verify legal timelines with
    counsel.
12. **Training.** Support staff must not browse customer jobs without a scoped, audited reason.
13. **Deletion.** Do not destroy evidence under legal hold; document exceptions.
14. **Children/vulnerable persons.** Avoid capturing unnecessary images; site notices may be needed.

---

## 4. Pilot privacy package (required before real data)

- [ ] Data map and data-flow diagram.
- [ ] Privacy notice in Amharic and English, reviewed by counsel and a fluent reviewer.
- [ ] Consent copy for photos/signatures/voice/location.
- [ ] Retention/deletion schedule.
- [ ] Processor list and contracts.
- [ ] Cross-border transfer assessment.
- [ ] Access-control matrix and support-access policy.
- [ ] Breach response procedure.
- [ ] Data-subject request procedure.
- [ ] Security controls and incident contacts.
- [ ] Pilot customer agreement/DPA.

No real customer data until this package is reviewed for the pilot scope.

---

## 5. Open questions for counsel

1. Commencement and current obligations under Proclamation No. 1321/2024.
2. Registration/notification duties for a small pilot.
3. Lawful basis for processing customer/site data on behalf of an organization.
4. Consent requirements for photos, signatures, voice, and location.
5. Cross-border transfer rules and permitted safeguards.
6. Retention periods for job evidence, quotes, test results, and audit logs.
7. Breach notification timing and regulator contact.
8. Data-subject access/deletion requirements and exceptions.
9. Processor agreement requirements.
10. Whether CCTV survey photos of premises are treated differently from footage.
11. Any sector-specific security requirements for CCTV/security services.
12. Tax/records retention interaction with deletion requests.

**Research status:** Legal position blocked. No compliance claim. Re-verify official sources with qualified counsel
before pilot or production.
