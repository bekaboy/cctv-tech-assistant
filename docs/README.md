# Documentation

This index defines the documentation layers for CCTV Technician Assistant. It is intentionally organized like a
blueprint: each layer has a distinct job, and no layer is allowed to claim implementation that another layer cannot
trace.

## Reading order

| Order | Audience                             | Start here                                                                                      |
| ----- | ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| 1     | Owner, product, engineering          | [README](../README.md)                                                                          |
| 2     | Product and delivery                 | [App requirements](01-product/app-requirements.md)                                              |
| 3     | Brand, visual contract, and field UX | [DESIGN.md](../DESIGN.md)                                                                       |
| 4     | Screen execution and states          | [UI execution spec](02-design/ui-execution-spec.md)                                             |
| 5     | Design rationale and screen map      | [App design](02-design/app-design.md)                                                           |
| 6     | Engineering and security             | [App architecture](03-architecture/app-architecture.md)                                         |
| 7     | Build sequence and repo integration  | [Build plan](04-engineering/build-plan.md)                                                      |
| 8     | Decisions and blockers               | [Assumptions and open decisions](assumptions-and-open-decisions.md), [ADR index](adr/README.md) |
| 9     | Traceability                         | [Requirements traceability](requirements-traceability.md)                                       |
| 10    | Delivery state                       | [Progress](progress.md)                                                                         |

## Documentation layers

| Layer        | Location                                                                                                       | Responsibility                                                                   | Current state                                                                                   |
| ------------ | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Governance   | `README.md`, `docs/assumptions-and-open-decisions.md`, `docs/requirements-traceability.md`, `docs/progress.md` | Decisions, scope, status, change control                                         | Written; approvals still pending                                                                |
| Product      | `docs/01-product/`                                                                                             | Users, jobs, requirements, acceptance criteria, scope                            | Written                                                                                         |
| Design       | `DESIGN.md`, `docs/02-design/`                                                                                 | Direction, tokens, screens, components, bilingual UX, accessibility              | Written; accent B selected; token file pending scaffold                                         |
| Architecture | `docs/03-architecture/`                                                                                        | System boundaries, data, API, sync, security, deployment                         | Written; no schema, OpenAPI, or code exists                                                     |
| Engineering  | `docs/04-engineering/`                                                                                         | Repository conventions, build sequence, import contracts, CI/release engineering | Build plan, conventions, and v2.38.0 equipment import contract written; no scaffold or importer |
| Operations   | `docs/05-operations/`                                                                                          | Runbooks, backups, incident response, support                                    | Written; no environment                                                                         |
| Research     | `docs/research/`                                                                                               | Source register and dated topic notes                                            | 10 notes written; re-verify before use                                                          |
| Testing      | `docs/testing/`                                                                                                | Test strategy, spike evidence, device/release gates                              | Strategy and PDF/Ethiopic + equipment-data spike evidence written; no app test suite            |
| Decisions    | `docs/adr/`                                                                                                    | Decision records with context and consequences                                   | 22 records; most Proposed; approvals pending                                                    |
| Checklists   | `docs/06-checklists/`                                                                                          | Phase gates, release, accessibility, Amharic review, security                    | Written                                                                                         |
| Skills/tools | `docs/skills/`                                                                                                 | Approved agent skills, MCP configuration, security rules                         | Policy written; no installations verified                                                       |

## Status labels

- **DECIDED** - owner-approved; changes require an ADR and explicit approval.
- **PROPOSED** - recommended for approval; not binding.
- **PLANNED** - scoped for a later phase.
- **DEFERRED** - intentionally outside current work.
- **BLOCKED** - external dependency or decision prevents completion.
- **OPEN** - unresolved; must not be assumed in implementation.
- **SPECIFIED** - documented but not built.
- **MOCKED** - placeholder/demo behavior, clearly labelled and never presented as working.
- **IMPLEMENTED** - code exists and a build or test has run; evidence is linked.
- **VERIFIED** - acceptance criteria pass with recorded evidence.

## Documentation rules

1. Requirements carry stable IDs and link to design and test evidence.
2. A feature is not complete because a screen exists. It is complete when its acceptance criteria and tests pass.
3. No document may introduce an unsourced price, provider capability, device specification, legal conclusion, or
   app-store permission.
4. When the specification and an owner decision conflict, record the conflict instead of silently editing either.
5. Research notes must include source URL, title, access date, version, and conclusion.
6. Every work session updates [progress](progress.md).
7. Customer data, credentials, receipt images, and production secrets never belong in documentation or agent context.
