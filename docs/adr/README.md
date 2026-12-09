# Architecture Decision Records

This directory holds immutable records of decisions that affect architecture, security, cost, platform support, or
delivery scope.

An ADR is **not** a design document and not a task list. It captures one decision, the context, alternatives,
consequences, and status.

## Status lifecycle

- **Proposed** - under review; not binding.
- **Accepted** - approved by the named owner/reviewer; binding until superseded.
- **Rejected** - considered and declined.
- **Superseded** - replaced by a later ADR; the old record remains.
- **Deferred** - intentionally postponed; no implementation may assume the decision.
- **Blocked** - cannot be decided until external input exists.

## Required template

```markdown
# ADR-NNNN: Title

- Status: Proposed | Accepted | Rejected | Superseded by ADR-NNNN | Deferred | Blocked
- Date: YYYY-MM-DD
- Owner/decision-maker:
- Related requirements:
- Related research:

## Context

What problem or force requires a decision? Include constraints and source references.

## Decision

The decision, stated precisely. No implementation wishlist.

## Alternatives considered

- Option A: trade-offs.
- Option B: trade-offs.
- Option C: trade-offs.

## Consequences

Positive, negative, security, privacy, operational, cost, localization, and migration consequences.

## Validation

How the decision will be tested or reviewed. What would cause reconsideration.

## Approval

Name/role, date, and link to owner approval evidence. Do not invent approval.
```

## ADR index

The table is an index of records that exist. **A Proposed record is not a binding decision; an Accepted record still
needs the named approval evidence in its Approval section.**

| ADR                                                    | Topic                                           | Status                                                              | Notes                                                                                                                                               |
| ------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [0001](0001-monorepo-and-package-boundaries.md)        | Monorepo and package boundaries                 | Proposed                                                            | pnpm + Turborepo; one package manager                                                                                                               |
| [0002](0002-android-first-with-pwa-companion.md)       | Android-first app with iPhone PWA companion     | Accepted (owner direction; signature pending)                       | Native iOS deferred; C-001                                                                                                                          |
| [0003](0003-nestjs-modular-monolith.md)                | NestJS modular monolith                         | Proposed                                                            | No microservices                                                                                                                                    |
| [0004](0004-postgresql-prisma-migrations.md)           | PostgreSQL + Prisma and migration policy        | Proposed                                                            | One ORM; expand/contract                                                                                                                            |
| [0005](0005-job-file-aggregate-and-stage-machine.md)   | Connected job-file aggregate and stage machine  | Proposed                                                            | Core domain model                                                                                                                                   |
| [0006](0006-offline-sqlite-outbox-conflicts.md)        | Offline SQLite, outbox, and conflict policy     | Proposed                                                            | No blind last-write-wins for critical data                                                                                                          |
| [0007](0007-auth-sessions-device-identity.md)          | Authentication, sessions, and device identity   | Proposed                                                            | Crypto capability spike required                                                                                                                    |
| [0008](0008-entitlements-now-payments-deferred.md)     | Entitlements now, payments deferred             | Accepted (owner direction D-011; signature pending)                 | No payment UI/schema                                                                                                                                |
| [0009](0009-oracle-always-free-pilot.md)               | Oracle Always Free pilot and production gate    | Accepted (owner direction D-012; signature pending)                 | No SLA/region in Ethiopia                                                                                                                           |
| [0010](0010-equipment-import-and-provenance.md)        | Equipment import and provenance                 | Proposed; v2.38.0 spike passed integrity checks; import blocked     | [Spike evidence](../testing/phase-0-equipment-data-spike.md); [contract](../04-engineering/equipment-import-contract-v2.38.0.md); OD-011/B-009 open |
| [0011](0011-pdf-generation-and-ethiopic-fonts.md)      | PDF generation and Ethiopic fonts               | Proposed; x86_64 spike passed; ARM64/Amharic review pending         | [Spike evidence](../testing/phase-0-pdf-ethiopic-spike.md)                                                                                          |
| [0012](0012-local-data-protection-and-app-lock.md)     | Local data protection and app lock              | Proposed; security spike required                                   | No credentials in MVP                                                                                                                               |
| [0013](0013-no-camera-credentials-in-mvp.md)           | No camera/NVR credentials in MVP                | Proposed                                                            | Future vault-backed design                                                                                                                          |
| [0014](0014-pwa-companion-scope.md)                    | PWA companion scope                             | Accepted (owner direction D-006; implementation choice proposed)    | Separate React PWA vs Expo web (OD-021)                                                                                                             |
| [0015](0015-data-residency-and-privacy-review.md)      | Data residency and privacy review               | Blocked                                                             | Legal counsel required                                                                                                                              |
| [0016](0016-android-distribution-and-release.md)       | Android direct distribution and release policy  | Accepted (owner direction D-005; operations proposed)               | Direct signed APK                                                                                                                                   |
| [0017](0017-api-contract-source-of-truth.md)           | API contract source of truth                    | Proposed; spike required                                            | Shared Zod/OpenAPI bridge                                                                                                                           |
| [0018](0018-admin-support-access.md)                   | Admin support-access scope                      | Proposed; privacy review required                                   | Scoped, time-bound, audited                                                                                                                         |
| [0019](0019-design-system-token-only-ui.md)            | Token-only UI and pure-neutral design system    | Proposed; accent B selected 2026-12-07; Direction signature pending | `DESIGN.md` is the contract                                                                                                                         |
| [0020](0020-onvif-and-diagnostics-boundary.md)         | ONVIF and diagnostics boundary                  | Proposed                                                            | Phase 3; read-only default                                                                                                                          |
| [0021](0021-access-control-deferral.md)                | Access-control expansion deferred               | Proposed                                                            | Documentation scope only                                                                                                                            |
| [0022](0022-open-source-repository-adoption-policy.md) | Open-source repository and data adoption policy | Proposed                                                            | Four-mode adoption rule                                                                                                                             |

## Decision rules

1. Do not edit an accepted ADR to change its decision. Supersede it with a new ADR.
2. Record rejected alternatives and why they were rejected.
3. Link the research evidence; provider/store claims can change.
4. Security, privacy, legal, and financial decisions require the appropriate human approval.
5. If implementation diverges from an ADR, stop and either update the code or write a new ADR.
6. Owner decisions in `docs/assumptions-and-open-decisions.md` do not become accepted ADRs until this directory contains
   the record with an approval date.
