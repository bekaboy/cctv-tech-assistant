# ADR-0004: PostgreSQL + Prisma and Migration Policy

- Status: Proposed
- Date: 2026-12-07
- Owner/decision-maker: Engineering
- Related requirements: architecture §6; NFR reliability/security
- Related research: PostgreSQL 18, Prisma documentation

## Context

The domain needs relational integrity, transactions, JSONB for flexible survey/assumption data, full-text/trigram
search, and auditable constraints. The team needs one ORM, typed queries, and repeatable migrations. PostgreSQL 18 and
Prisma 7.x are the current researched direction; compatibility must be proven in CI.

## Decision

- **PostgreSQL 18** as the system of record.
- **Prisma** as the only ORM/query layer; no second ORM.
- Migrations are versioned SQL generated/reviewed through Prisma Migrate.
- Use **expand/contract** migrations: add compatible columns/tables, backfill, switch reads/writes, then remove old
  structures in a later release.
- Every tenant-owned table has `organization_id`, indexed; application repositories scope by it.
- Money is `BIGINT` minor units + `CHAR(3)` currency; no floats.
- Timestamps are `timestamptz` UTC; server sets `created_at`/`updated_at`.
- UUID primary keys; prefer UUIDv7 if Prisma/PostgreSQL support is verified, otherwise UUIDv4.
- JSONB only for flexible/non-primary data; query/filter fields are typed columns.
- No raw SQL without review and parameterization.
- Migrations run in CI against a disposable PostgreSQL; production migrations are backed up and reversible where
  possible.

## Alternatives considered

- **Drizzle:** lighter and SQL-first, but the team direction and prior research favor Prisma; one ORM rule.
- **TypeORM:** weaker type safety/migration ergonomics; rejected.
- **MySQL/SQLite server:** PostgreSQL's constraints, JSONB, full-text, and operational maturity fit better.

## Consequences

Positive: strong integrity, one query layer, typed client, clear migrations.

Negative: Prisma can hide inefficient queries; migration review is mandatory. PostgreSQL 18 compatibility must be
tested, not assumed.

Security: parameterized queries reduce injection risk; DB roles are least privilege; no public DB exposure.

## Validation

- CI runs migrations from zero and from the previous release.
- Integration tests cover constraints, tenant scope, and money rounding.
- `EXPLAIN` checks critical queries; no N+1 in list endpoints.
- Reconsider only with measured evidence and a superseding ADR.

## Approval

No approval recorded. Proposed.
