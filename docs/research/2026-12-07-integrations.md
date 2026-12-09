# Integrations: Boundaries and Candidate Adapters

**Question:** Which integrations make the technician workflow more useful without turning the product into a VMS, a
network scanner, or an unbounded credential store?

**Date accessed:** 2026-12-07  
**Status:** Most integrations deferred. No integration is implemented.  
**Related:** architecture §16, ADR-0020, ADR-0021, OD-015, D-013, D-015.

---

## 1. Integration principles

1. **The job file is the system of record.** Integrations read/write through APIs; they do not become a second source of
   truth.
2. **Read-only by default.** Any write action needs explicit scope, confirmation, and audit.
3. **Authorized networks only.** No scanning of arbitrary public IPs or customer networks without permission.
4. **No credentials in the field app.** Camera/NVR credentials are not stored in MVP; future credential handling needs a
   vault and an ADR.
5. **Adapters over hardwiring.** Each integration sits behind an interface with timeouts, retries, and failure states.
6. **No compatibility claims from a protocol checkbox.** Integration results carry evidence and limitations.
7. **Licence and security review before adoption.** An open-source library is not automatically approved.

---

## 2. Candidate integrations

| Integration                          | Value                                                         | Phase        | Decision                                                                    |
| ------------------------------------ | ------------------------------------------------------------- | ------------ | --------------------------------------------------------------------------- |
| ONVIF device information (read-only) | Confirm model/firmware/media profiles on an authorized LAN    | Phase 3      | Candidate via `agsh/onvif` (MIT); requires credential vault and lab testing |
| RTSP stream check                    | Verify a stream is reachable and a profile works              | Phase 3      | Read-only, authorized, no credential storage in MVP                         |
| Frigate config export                | Help a technician produce a starter config from the catalogue | Phase 3      | Export only; no runtime dependency; label as template                       |
| go2rtc / Home Assistant              | Customer-owned recording/automation                           | Later        | Documentation/export only; no managed service                               |
| NetBox                               | Site/rack/network/IP/cable documentation                      | Phase 3      | Pattern/optional adapter; Apache-2.0; not MVP                               |
| MikroTik / TP-Link Omada             | Switch/VLAN/PoE context                                       | Later        | Read-only discovery only with explicit authorization; vendor APIs vary      |
| OSDP/access control                  | Future door/reader diagnostics                                | Deferred     | Separate ADR and security review                                            |
| Email/SMS                            | Verification, reset, reminders                                | Before pilot | Provider not selected; no fake "sent" state                                 |
| Object storage                       | Photos/PDFs                                                   | MVP          | S3-compatible adapter; private buckets                                      |
| Error tracking                       | Operations                                                    | Pilot        | PII redaction and policy approval required                                  |

---

## 3. ONVIF/RTSP boundary

### Allowed in a future read-only diagnostic

- Discover devices on an explicitly authorized subnet.
- Read manufacturer/model/firmware, capabilities, media profiles, encoder settings, and stream URIs.
- Test that a stream is reachable from the diagnostic host.
- Record results as evidence with timestamp, scope, and tool version.

### Not allowed

- Brute-force or default-credential testing.
- Changing camera/NVR configuration without explicit confirmation.
- Exporting credentials or stream URLs with embedded passwords.
- Scanning public IP ranges or networks the customer does not own.
- Claiming universal compatibility from a successful ONVIF response.
- Sending camera data to AI or third-party analytics.

### Security requirements

- Credential vault with encryption, access audit, and rotation.
- Per-job authorization and network scope.
- Outbound-only agent (if used), signed jobs, short-lived tokens.
- Rate limits and timeouts.
- Lab test matrix with representative cameras/NVRs.
- Clear "this is a diagnostic, not a certification" copy.

---

## 4. Network documentation

- NetBox's model (sites, racks, devices, interfaces, IPs, VLANs, cables) is a useful reference.
- The MVP needs only enough network data for survey/design/install: entry point, switch location, IP ranges, VLAN, PoE
  budget, cable routes.
- A future adapter could export/import site documentation, but it must not expose customer network data to unauthorized
  users.
- `netbox-community/devicetype-library` (CC0) could seed switch/router models; import with the same provenance/QA
  process as camera data.

---

## 5. Recording/VMS boundary

- The product is **not** a VMS or cloud recorder.
- It may generate configuration templates for Frigate/go2rtc or document an existing VMS.
- It does not store live footage, manage retention, or monitor streams continuously.
- Any future live integration needs a separate product decision, privacy review, and architecture.

---

## 6. Access control boundary

- The job file can record access-control scope: doors, readers, controllers, lock types, credential policy, and
  commissioning checks.
- Hardware integration is deferred. OSDP/Leosac/Aporta are references, not approved dependencies.
- Door control is safety-critical; a future integration needs a dedicated ADR, partner hardware, and security review.

---

## 7. Integration acceptance checklist

- [ ] Licence approved and recorded.
- [ ] Security review completed.
- [ ] Credential handling designed (or explicitly absent).
- [ ] Network scope/authorization enforced.
- [ ] Read-only default; write actions confirmed.
- [ ] Timeouts, retries, and failure states.
- [ ] Evidence/provenance stored.
- [ ] No compatibility overclaim.
- [ ] Customer data minimization.
- [ ] Real-device/lab test evidence.
- [ ] Documentation and traceability updated.

---

## 8. Open decisions

- Whether ONVIF diagnostics are worth the credential/security cost in Phase 3.
- Whether to support Frigate config export in MVP or later.
- Whether NetBox integration has pilot demand.
- Which notification provider to approve.
- Whether access control remains documentation-only.

**Research status:** Boundaries and candidate libraries are researched; no integration is approved or implemented.
