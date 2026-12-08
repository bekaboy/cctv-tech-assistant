# ADR-0003: NestJS Modular Monolith

- Status: Proposed
- Date: 2026-12-07
- Owner/decision-maker: Engineering
- Related requirements: architecture §3-4; NFR maintainability/operability
- Related research: NestJS documentation

## Context

The API must cover identity, organizations, jobs, surveys, design, quotes, files, sync, equipment, reports, and admin. The initial scale assumption is up to 100 organizations and 1,000 monthly active technicians. A microservice split would add network, deployment, and consistency complexity before it is justified.

## Decision

Build the backend as a **NestJS modular monolith** with explicit modules:

`auth`, `organizations`, `users`, `devices`, `customers`, `sites`, `jobs`, `survey`, `design`, `calculators`, `quotes`, `install`, `commissioning`, `handover`, `assets`, `maintenance`, `equipment`, `files`, `sync`, `reports`, `admin`, `audit`, `notifications`.

Rules:

- Modules communicate through public services/contracts, not cross-module repository access.
- Each module owns its tables and migrations.
- Controllers validate DTOs; services enforce authorization and domain rules.
- Domain calculations live in `packages/domain`, not in controllers.
- Async work (PDF, imports, email) goes through BullMQ; the API does not block on it.
- One deployable API process plus one worker process for the pilot; no Kubernetes.
- Extract a service only when a measured scaling, security, or ownership boundary justifies it, with a new ADR.

## Alternatives considered

- **Microservices:** independent scaling but premature; rejected.
- **Serverless functions:** cold starts, local dev complexity, and DB connection management; rejected for pilot.
- **Framework-less Node:** more control but slower delivery and fewer conventions; rejected.

## Consequences

Positive: one deploy, shared transactions, clear module boundaries, easier debugging.

Negative: a monolith can become tangled; module boundaries must be enforced in review/CI. A single process is a single failure domain for the pilot.

Security: authorization guards and tenant scope are centralized but must be tested per module; no module may bypass policy.

## Validation

- Integration tests cover each module's authz and tenant isolation.
- Module dependency checks reject cross-module repository imports.
- API p95 budgets hold on the pilot VM.
- Reconsider extraction only with measured evidence.

## Approval

No approval recorded. Proposed.
