# Hosting: Oracle Cloud Always Free as Pilot Only

**Question:** Is Oracle Cloud Always Free adequate for the pilot, and what prevents it from being treated as production
hosting?

**Date accessed:** 2026-12-07  
**Status:** Reported; re-verify quotas/terms before provisioning.  
**Related:** D-012, ADR-0009, OD-015, architecture §18.

---

## 1. Verified/reported constraints

| Constraint       | Reported detail                                                                                 | Consequence                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Region           | No Ethiopia region; Johannesburg was the nearest researched region                              | Cross-border data transfer and latency must be assessed           |
| SLA              | Always Free resources have no SLA                                                               | Pilot only; no availability promise                               |
| Compute          | Always Free ARM allocation is limited (prior research indicated 2 OCPU / 12 GB; verify tenancy) | Single VM; API, worker, DB, and storage compete for memory        |
| Block storage    | Prior research indicated ~200 GB                                                                | Photos/PDF growth will exhaust it                                 |
| Object storage   | Prior research indicated ~20 GB                                                                 | Evidence storage is the first limit; compression/lifecycle needed |
| Home region      | Resources are home-region-bound                                                                 | Moving regions is not trivial                                     |
| Idle reclamation | Free resources may be reclaimed if idle                                                         | Backups and monitoring are mandatory; no production dependency    |
| Network/egress   | Free-tier limits apply                                                                          | Large PDFs/photos and backups can hit limits                      |
| ARM64            | Images and Prisma engines must support ARM64                                                    | Verify before deployment                                          |

These are planning constraints, not contractual facts. Oracle can change free-tier terms.

---

## 2. Pilot topology

- One ARM VM.
- Caddy/NGINX for TLS, headers, rate limits, static admin/PWA.
- NestJS API container.
- PostgreSQL 18 on a persistent block volume.
- Redis for BullMQ/rate limits (required for PDF/import jobs).
- Worker container for PDFs/imports.
- S3-compatible object storage (OCI Object Storage if quotas allow; MinIO locally).
- Nightly encrypted backup to separate storage/account.
- External uptime check and basic metrics.

No Kubernetes. No multi-region. No high-availability claim.

---

## 3. Production gate

Do not call the pilot "production-ready." Before paying customers or regulated data at scale:

- Move to a paid/contracted environment with an SLA and capacity plan.
- Resolve data residency and cross-border transfer with qualified Ethiopian counsel.
- Complete a restore drill and disaster-recovery exercise.
- Establish monitoring/on-call, incident response, and breach notification.
- Confirm backups, object-storage lifecycle, and key custody.
- Reassess cost, egress, and storage growth.
- Complete security review/penetration testing as appropriate.

---

## 4. Capacity assumptions

- Up to 100 organizations / 1,000 monthly active technicians for initial architecture; validate with pilot data.
- File storage dominates growth; measure bytes per job.
- The 20 GB object-storage allowance is likely the first hard limit.
- Disk alerts at 70%/85%; block risky writes at critical threshold.
- PDF/import jobs run on a worker to protect API latency.

---

## 5. Open decisions

- OD-015: production hosting, availability, RPO/RTO, support SLA.
- B-011: tenancy/quota/region confirmation.
- B-012: production hosting budget/contract.
- Whether OCI Object Storage or a separate provider is used for pilot evidence.
- Backup encryption/key custody and restore ownership.

**Research status:** Free-tier details are time-sensitive and must be re-verified in the actual tenancy before
provisioning. This note is not a compliance or availability conclusion.
