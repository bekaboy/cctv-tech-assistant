# ADR-0009: Oracle Always Free Pilot and Production Gate

- Status: Accepted (owner direction D-012 recorded 2026-12-07; formal signature pending)
- Date: 2026-12-07
- Owner/decision-maker: Product owner/ops
- Related requirements: NFR capacity/availability; OD-015
- Related research: hosting note; Oracle Free Tier

## Context

The pilot needs low-cost centralized hosting. Oracle Cloud Always Free is available, but has no Ethiopia region, no SLA,
limited ARM/block/object storage, home-region binding, and idle reclamation. It cannot be treated as production-ready
for paying customers or regulated data at scale.

## Decision

- Use Oracle Cloud Always Free for **development/pilot only**.
- Single ARM VM, Docker Compose/minimal runtime, Caddy/NGINX, PostgreSQL on a persistent volume, Redis for jobs/rate
  limits, worker, S3-compatible object storage.
- Nightly encrypted backups to separate storage/account; external uptime check.
- No Kubernetes, no multi-region, no availability claim.
- Production requires a paid/contracted environment with SLA, capacity, data-residency review, restore drill,
  monitoring, and security review.
- Re-verify quotas/terms in the actual tenancy before provisioning.

## Alternatives considered

- **Paid cloud now:** better SLA but cost before pilot validation; deferred.
- **Self-hosted on customer site:** operational/support burden; rejected for pilot.
- **Serverless/managed platform:** vendor/cost uncertainty; not selected.

## Consequences

Positive: low pilot cost; simple topology.

Negative: capacity/reclamation risk; cross-border data questions; no HA; ARM64 compatibility work.

Security: single VM is a broad compromise target; minimal services, patching, least privilege, no public DB, monitoring,
and a rebuild runbook are required.

## Validation

- Provision tenancy; confirm region/quota/ARM images.
- Load test pilot workload; measure disk/object growth.
- Restore drill from off-instance backup.
- Reconsider before any paid launch.

## Approval

Owner direction recorded (D-012). Formal approval signature/date not recorded.
