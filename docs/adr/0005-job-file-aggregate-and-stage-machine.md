# ADR-0005: Connected Job File and Stage Machine

- Status: Proposed
- Date: 2026-12-07
- Owner/decision-maker: Product/engineering
- Related requirements: JOB-001..014, TEA-001..008; D-001..D-003
- Related research: product blueprint; field workflow research

## Context

Technicians lose continuity across notebooks, chat, Excel, and memory. The product's core value is one job file from
Lead to Maintain. Without an explicit aggregate and stage machine, features become separate silos and evidence is
duplicated.

## Decision

- `Job` is the aggregate root for field work.
- Stages: `lead -> survey -> design -> quote -> install -> commission -> handover -> maintain`, with `archived` as a
  terminal/exit path.
- Transitions are **commands**, not arbitrary status writes.
- A transition validates actor role, current version, job type, and gate requirements.
- Gate exceptions are explicit records with reason, scope, approver, and timestamp; they never fake missing evidence.
- Stage events are append-only; reopening a stage creates a new event and preserves history.
- Survey, design, quote, install, commission, handover, assets, maintenance, files, and activity link to the job; they
  do not create a second source of truth.
- Offline transitions are provisional until server acknowledgement; conflicts are manual.
- A job can be survey-only, installation, service, or maintenance; `project_group_id` may group phases later without
  replacing the job.

## Alternatives considered

- **Separate project/ticket/quote/asset apps:** flexible but fragments the record; rejected.
- **Free-form status field:** simple but bypasses gates and audit; rejected.
- **Event sourcing for everything:** strong audit but high complexity; rejected for MVP. Append-only stage/audit events
  are enough.

## Consequences

Positive: continuity, traceability, enforceable gates, one place for reports.

Negative: stage gates can feel rigid; exceptions must be designed carefully. The job aggregate can grow large; queries
must be scoped.

Security: transitions are authorization points; audit events record who changed what.

## Validation

- State-machine unit tests cover every legal/illegal transition.
- Integration tests cover role/version/gate failures and exception paths.
- Offline transition conflict tests preserve both versions.
- Pilot users complete survey → design → quote without re-entry.

## Approval

No approval recorded. Proposed.
