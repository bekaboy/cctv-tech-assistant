# Operations Runbook (Pilot)

**Status:** Proposed; no environment is provisioned.  
**Date:** 2026-12-07  
**Scope:** Oracle Always Free pilot topology; production requires a separate gate.  
**Related:** architecture §18, ADR-0009, hosting research.

---

## 1. Environments

| Environment | Host                 | Data                                  | Access           |
| ----------- | -------------------- | ------------------------------------- | ---------------- |
| Local       | Developer machine    | Synthetic                             | Developer        |
| CI          | Ephemeral runners    | Fixtures                              | CI               |
| Pilot       | Oracle ARM VM        | Real pilot data under reviewed notice | Ops + pilot orgs |
| Production  | Paid/contracted host | Paying customers                      | Blocked          |

Separate databases, buckets, secrets, domains. No production data locally.

---

## 2. Services

- Caddy/NGINX: TLS, headers, rate limits, static admin/PWA.
- API: NestJS container.
- Worker: PDF/import/queue container.
- PostgreSQL 18: persistent block volume.
- Redis: BullMQ/rate limits.
- Object storage: OCI/MinIO, private.
- Backups: encrypted, off-instance.
- Uptime check.

No public DB/Redis/storage. SSH keys only.

---

## 3. Deploy

1. CI builds/tests; image digests recorded.
2. Back up DB and verify backup completion.
3. Pull new image(s); run expand migration.
4. Start API/worker; wait for readiness.
5. Smoke: health, login, job read, file signed URL, PDF generation.
6. Keep previous image for rollback.
7. Record release: commit, image digest, migration set, approver, time.

Rollback: previous image + compatible schema; DB rollback only with a tested plan.

---

## 4. Backup and restore

- Nightly PostgreSQL base backup + WAL/continuous archiving if feasible.
- Object storage versioning/lifecycle.
- Encrypted backups to separate storage/account.
- Monthly restore drill into isolated environment; record duration/result.
- Proposed pilot RPO 24h / RTO 8h (not an SLA).
- Test deleted file restore and corrupted DB restore.
- Document key custody/disaster contacts.

**A backup on the same disk is not a backup.**

---

## 5. Monitoring and alerts

- Uptime check every minute.
- API latency/error rate, 5xx.
- Sync failures/conflicts.
- Queue depth/failures.
- PDF/import failures.
- Upload failures/storage.
- DB connections/disk.
- Backup success.
- Certificate expiry.
- Auth anomalies.
- Disk 70% warn, 85% critical; block risky writes at critical.

---

## 6. Incident procedures

### 6.1 API down

1. Check edge/TLS, container status, DB/Redis/storage readiness.
2. Check disk/memory; restart only after capturing logs.
3. If DB issue, do not delete data; fail closed.
4. Communicate status/facts; no speculation.
5. Post-incident review.

### 6.2 Database down/corrupt

1. Stop writes; preserve logs/volume.
2. Assess corruption; restore latest verified backup if needed.
3. Reconcile lost operations from `change_log`/client outbox where possible.
4. Verify tenant boundaries/audit after restore.
5. Record RPO/RTO actuals.

### 6.3 Object storage unavailable

1. API returns clear dependency error; no fake upload success.
2. Clients keep local originals and retry.
3. Do not delete local evidence.
4. Check quota/credentials/network.

### 6.4 Disk full

1. Alert; stop non-critical writes.
2. Clear temp/cache safely; move/compress evidence per policy.
3. Do not delete evidence/audit.
4. Expand volume or migrate; verify backups.

### 6.5 Auth anomaly

1. Rate-limit/block offending IP/account.
2. Revoke sessions/devices if compromise suspected.
3. Force password reset/MFA.
4. Audit access; notify per policy.

### 6.6 Device lost/stolen

1. Revoke device/sessions.
2. Assess local data exposure (no credentials; app lock/SQLCipher status).
3. Notify org/owner; document.
4. Remote wipe if implemented.

### 6.7 Certificate expiry/TLS

1. Renew; reload proxy.
2. Verify chain/HSTS.
3. Monitor expiry alert.

### 6.8 Bad equipment import

1. Flip active catalogue version back.
2. Invalidate search caches; notify clients.
3. Mark run rolled_back; investigate; re-import.
4. Do not delete raw records.

### 6.9 Bad release

1. Roll back image/PWA cache/APK if possible.
2. Keep DB migration compatibility.
3. Communicate version/minimum-version change.
4. Post-incident review.

### 6.10 Breach

1. Contain; preserve evidence; do not destroy logs.
2. Assess data/tenants.
3. Notify per counsel-approved procedure/timelines.
4. Provide facts; no unsupported "no breach" claim.
5. Remediate and review.

---

## 7. Routine operations

- Daily: backup success, uptime, disk, error rate.
- Weekly: dependency/security alerts, queue depth, storage growth.
- Monthly: restore drill, access review, certificate check.
- Per release: migration/backup/smoke/rollback plan.

---

## 8. Support access

- No default customer browse.
- Scoped/time-bound grant with reason/ticket; customer-visible audit.
- Break-glass: MFA + second approver + post-review.
- Support must not request camera credentials.

---

## 9. Production gate

Before paid customers:

- Paid/contracted host with SLA/capacity.
- Data-residency/legal review.
- Restore/DR drill.
- Pen test/security review.
- Monitoring/on-call/incident process.
- Backup/key custody.
- Support/retention/deletion operations.
- Cost/capacity model.

---

## 10. Contacts and ownership

| Role           | Name | Contact |
| -------------- | ---- | ------- |
| Product owner  | TBD  | TBD     |
| Ops/on-call    | TBD  | TBD     |
| Security       | TBD  | TBD     |
| Legal/privacy  | TBD  | TBD     |
| Oracle account | TBD  | TBD     |

No contact is invented; fill before pilot.

**Status:** Runbook draft. No environment, backup, or drill evidence exists.
