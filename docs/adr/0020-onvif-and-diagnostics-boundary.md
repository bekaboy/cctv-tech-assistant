# ADR-0020: ONVIF and Diagnostics Boundary

- Status: Proposed
- Date: 2026-12-07
- Owner/decision-maker: Engineering/security
- Related requirements: future diagnostics; D-015; ADR-0013
- Related research: `agsh/onvif`; integrations note

## Context

Technicians need to confirm device identity, capabilities, and stream reachability. ONVIF is common, but discovery and
device access require credentials and an authorized network. The MVP does not store camera/NVR credentials. A
diagnostics feature could easily become an unsafe network scanner.

## Decision

- ONVIF/RTSP diagnostics are **Phase 3**, not MVP.
- A future diagnostics adapter may use `agsh/onvif` (MIT) behind an interface.
- Default is **read-only**: device info, capabilities, media profiles, stream reachability.
- No default-credential testing, no brute force, no arbitrary public scanning, no silent writes.
- Credentials, if ever supported, require a vault, per-job authorization, audit, rotation, and a separate ADR
  superseding ADR-0013.
- Diagnostic scope is an explicitly authorized subnet/job; results carry timestamp, scope, tool version, and evidence.
- No compatibility guarantee from a successful ONVIF response.
- A Site Agent, if ever built, is outbound-only, signed-job, scoped, and revocable.

## Alternatives considered

- **Build diagnostics in MVP:** high security/credential cost, unproven demand; rejected.
- **Use a third-party cloud scanner:** sends customer network data outside; rejected.
- **Manual guidance only:** safe but less useful; may be the MVP fallback.

## Consequences

Positive: avoids a dangerous capability before demand/security readiness.

Negative: technicians still troubleshoot manually; future work needs lab/credential design.

Security: network scope, authorization, rate limits, no credential storage, no public scanning.

## Validation

- Lab test matrix with representative devices.
- Authorization/scope tests; write-action confirmation.
- Security review before any credential collection.
- Reconsider with pilot demand and a vault design.

## Approval

No approval recorded. Proposed.
