# ADR-0001: Monorepo and Package Boundaries

- Status: Proposed
- Date: 2026-12-07
- Owner/decision-maker: Engineering (owner approval pending)
- Related requirements: NFR maintainability/operability; delivery sequence
- Related research: repository survey; Expo/NestJS/Prisma documentation

## Context

The product has a mobile app, an admin web app, a PWA companion, an API, a worker, shared domain calculators, shared API
contracts, design tokens, and localization resources. These must share types and rules without becoming a tangle of
copy-paste.

The team is small. A microservice split would add deployment and observability cost before there is scale to justify it.

## Decision

Use **pnpm workspaces + Turborepo** in one repository with explicit package boundaries:

```
apps/mobile        Expo/React Native Android app
apps/admin         React/Vite admin
apps/companion     React/Vite PWA
apps/api           NestJS API
apps/worker        NestJS/BullMQ worker
packages/contracts Shared Zod schemas + generated OpenAPI types
packages/domain    Pure calculators, money, stage rules, coverage
packages/db        Prisma schema/client/repositories
packages/design-tokens Shared tokens (web CSS + mobile TS)
packages/i18n      Typed Amharic/English resources
packages/config    Shared lint/tsconfig/env validation
```

Rules:

- One package manager and one lockfile.
- Apps may depend on packages; packages may not depend on apps.
- `domain` is pure TypeScript with no NestJS, React, Prisma, or network imports.
- `contracts` owns request/response schemas; no hand-written duplicate types.
- `db` owns migrations and persistence; domain logic does not import Prisma.
- No circular package dependencies; CI enforces the graph.
- Shared code is extracted only when a second real consumer exists, not speculatively.

## Alternatives considered

- **Polyrepo:** simpler ownership boundaries but type/contract drift and slow cross-cutting changes for a small team;
  rejected for MVP.
- **Single app folder:** fastest start but mixes mobile, web, and server concerns; rejected.
- **Microservices:** independent scaling but premature operational complexity; rejected.

## Consequences

Positive: one install, shared types, atomic changes, consistent tooling, easier CI.

Negative: CI must be scoped/filtered to avoid rebuilding everything; package boundaries need discipline; Turborepo cache
configuration must be correct.

Security: one repository does not mean one runtime; secrets and deployment credentials stay per app/environment.

## Validation

- CI builds only affected packages and still runs contract/type checks.
- A dependency-graph check rejects cycles and forbidden imports.
- A clean clone can install, type-check, test, and build with documented commands.
- Reconsider if the repo becomes too large for CI or ownership boundaries blur.

## Approval

No approval recorded. Proposed for owner/engineering review.
