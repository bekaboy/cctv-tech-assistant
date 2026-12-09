# ADR-0017: API Contract Source of Truth and OpenAPI Bridge

- Status: Proposed; spike required
- Date: 2026-12-07
- Owner/decision-maker: Engineering
- Related requirements: architecture §7; NFR maintainability
- Related research: NestJS/OpenAPI/Zod docs; A-014

## Context

The mobile app, admin, PWA, and API must agree on request/response shapes. Hand-maintaining DTOs, Zod schemas, and
OpenAPI invites drift. The team wants one source of truth and generated clients.

## Decision (proposed)

- `packages/contracts` owns Zod schemas and shared enums.
- OpenAPI 3.1 is generated from those schemas (or from NestJS DTOs if a mature bridge is proven).
- Mobile/admin/PWA clients use generated types or validated schemas from the same source.
- CI checks contract drift and rejects breaking changes without a version/migration path.
- Use `application/problem+json` errors with stable codes; no stack traces.
- Cursor pagination, explicit filter/sort allowlists, `baseVersion` concurrency, and `Idempotency-Key` are part of the
  contract.
- If a shared-Zod bridge is not viable, generate Zod from OpenAPI and keep one hand-written source; do not maintain two.

## Alternatives considered

- **NestJS DTOs only:** good OpenAPI, but mobile loses runtime validation unless generated.
- **Zod only:** good runtime validation, but OpenAPI generation needs a bridge.
- **GraphQL:** flexible but adds complexity and caching/authorization questions; rejected for MVP.
- **tRPC:** great TypeScript DX but couples clients and server; not ideal for public/admin/PWA; rejected.

## Consequences

Positive: less drift, typed clients, contract tests.

Negative: tooling spike; generated code/build step; breaking-change discipline.

Security: schemas validate input at the boundary; authz still separate; no schema leakage of internal fields.

## Validation

- Spike NestJS + Zod + OpenAPI generation.
- CI fails on drift; generated client compiles.
- Contract tests cover errors, pagination, concurrency, idempotency.
- Reconsider if the bridge is unstable or adds excessive complexity.

## Approval

No approval recorded. Proposed; A-014 must be validated.
