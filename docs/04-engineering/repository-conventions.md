# Repository and Engineering Conventions

**Status:** Proposed; applies once the monorepo is scaffolded.  
**Date:** 2026-12-07  
**Related:** ADR-0001, ADR-0003, ADR-0004, ADR-0017, build plan.

---

## 1. Branching and commits

- `main` is deployable to pilot only after CI and review.
- Short-lived feature branches: `feat/<area>-<short>`, `fix/<area>-<short>`, `docs/<topic>`, `chore/<topic>`.
- Conventional Commits: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`, `security:`.
- A commit contains one logical change; migration + code + tests together.
- Squash merge; PR description states behavior, tests, risk, and screenshots for UI.
- No direct push to `main` once CI exists.
- Never commit secrets, customer data, `.env`, keystores, or receipts.

---

## 2. Code style

- TypeScript strict mode; no implicit `any`.
- ESLint + Prettier; CI fails on warnings that are errors.
- Named exports for shared packages; default exports only where a framework requires.
- `kebab-case` files; `PascalCase` React components; `camelCase` functions/variables.
- Zod at boundaries; parse, don't validate loosely.
- No `any` in contracts; use `unknown` + schema.
- No raw SQL without review.
- No `console.log` in production paths; use the logger with redaction.
- Comments explain why, not what.
- Error codes are stable; user copy is localized on the client.

---

## 3. Package boundaries

| Package              | May import                             | Must not import                |
| -------------------- | -------------------------------------- | ------------------------------ |
| `packages/domain`    | TypeScript only                        | NestJS, React, Prisma, network |
| `packages/contracts` | Zod                                    | DB/React/NestJS runtime        |
| `packages/db`        | Prisma, domain types                   | React/NestJS controllers       |
| `apps/api`           | contracts, domain, db, config          | mobile/admin UI                |
| `apps/mobile`        | contracts, domain, design-tokens, i18n | server/db                      |
| `apps/admin`         | contracts, design-tokens, i18n         | server/db                      |
| `apps/companion`     | contracts, design-tokens, i18n         | server/db                      |

CI checks the graph; no cycles; no deep relative imports across packages (use package exports).

---

## 4. API rules

- Controllers thin; services own authorization/domain; repositories own queries.
- DTO/schema validation at the edge.
- Tenant scope from session, never client body.
- `baseVersion` for mutable resources; `409` on mismatch.
- `Idempotency-Key` for replayable mutations.
- Problem+JSON errors; no stack traces.
- Cursor pagination; allowlisted filters/sorts.
- No raw SQL, arbitrary storage keys, or arbitrary URLs.
- Contract tests and generated client drift checks.

---

## 5. Database rules

- Prisma is the only ORM.
- Expand/contract migrations; never drop a column in the same release that stops reading it.
- Back up before destructive migration; test rollback.
- Every tenant table has `organization_id` indexed.
- Money integer minor units; timestamps UTC.
- Constraints for invariants; not only application checks.
- Seed data is synthetic and labelled.
- No production data in local/CI.

---

## 6. Localization

- `packages/i18n` owns typed `am`/`en` resources.
- No hardcoded user-facing strings in components.
- ICU interpolation/plurals; no sentence concatenation.
- Technical identifiers/units stay exact.
- Amharic is LTR; line height 1.55–1.65.
- Missing keys fail tests/CI.
- Production copy requires fluent technical review.

---

## 7. Design

- Read `DESIGN.md` before UI work.
- Tokens only; no raw hex/default palette.
- One accent; no pills/badges/gradients/side stripes/glass/emoji.
- Run `node scripts/design-scan.mjs`; print the 2-line PROOF.
- Screenshots at 360/768/1024/1440.
- Amharic/English and 200% text tests.
- No UI build until accent/token approval.

---

## 8. Testing

- Unit for domain/money/coverage/gates.
- Integration for API/DB/authz/migrations.
- Contract for schemas/generated clients.
- Mobile component/E2E; web E2E; PWA real-device.
- Security tests for tenant isolation/replay/upload/rate limits.
- No merge with failing tests; no success claim without a run.

---

## 9. Logging and observability

- Structured JSON: request id, route, status, latency, actor id, org id, error code.
- Redact passwords, tokens, cookies, auth headers, customer PII, camera credentials.
- Health: live/ready (DB/storage/queue).
- Metrics: latency/errors, sync failures/conflicts, queue depth, PDF failures, uploads, DB connections, disk, backup.
- Audit separate from operational logs.
- Alerts: auth anomalies, repeated 5xx, backup failure, disk, cert expiry, queue backlog, import failure.

---

## 10. Secrets and configuration

- Runtime injection from an approved secret manager; never commit.
- `.env.example` names/placeholders only.
- Separate credentials per environment/service.
- Least-privilege DB/storage roles.
- CI OIDC/short-lived credentials where possible.
- Secret/dependency scanning.
- Rotation/revocation documented before production.

---

## 11. Documentation and progress

Every PR updates:

- Relevant docs/ADRs/traceability.
- `docs/progress.md` work log.
- Test evidence/commands.
- Screenshots for UI.
- Known limitations/blockers.

No document may claim implemented/mocked/verified without evidence. Status labels: DECIDED, PROPOSED, PLANNED, DEFERRED,
BLOCKED, OPEN, IMPLEMENTED, VERIFIED.

---

## 12. Release

- Version semantic; release notes.
- Migration set and backup recorded.
- Signed Android artifact + checksum.
- PWA cache version.
- API image digest.
- Smoke tests.
- Rollback plan.
- No release without a real pipeline run.

---

**Status:** Proposed. No repository exists yet.
