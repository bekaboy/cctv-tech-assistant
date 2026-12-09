# CCTV Technician Assistant

**Working title.** A bilingual, field-first workspace for CCTV and access-control technicians in Ethiopia.

> **Identify. Plan. Configure. Connect. Troubleshoot. Document.**

---

## Status

| Item              | State                                                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Repository        | Monorepo scaffold + Phase 0 documentation + Piece 0 Today reference screen. No API, admin UI, or signed APK exists.    |
| Current phase     | Phase 0 — discovery, requirements, design, architecture, spikes, Piece 0 reference UI.                                 |
| Product blueprint | Documented for review; accent B selected 2026-12-07; Direction approved in conversation 2026-12-09; signature pending. |
| Android           | Expo SDK 50 mobile app; web export and local gates pass; EAS Android build has not yet succeeded, so there is no APK.  |
| iPhone            | Planned PWA companion for pilot use; native iOS is deferred.                                                           |
| Payments          | **Deferred.** Architecture leaves explicit seams; no checkout, receipt upload, or payment UI.                          |
| Production launch | **Blocked** pending pricing, legal/privacy review, Amharic reviewer, Oracle tenancy, Android signing, pilot customers. |

---

## Documentation

Start here:

| Order | Audience                            | Document                                                                                                  |
| ----- | ----------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 1     | Owner, product, engineering         | [README](README.md)                                                                                       |
| 2     | Product and delivery                | [App requirements](docs/01-product/app-requirements.md)                                                   |
| 3     | Brand, visual contract, field UX    | [DESIGN.md](DESIGN.md)                                                                                    |
| 4     | Screen execution and states         | [UI execution spec](docs/02-design/ui-execution-spec.md)                                                  |
| 5     | Design rationale and screen map     | [App design](docs/02-design/app-design.md)                                                                |
| 6     | Engineering and security            | [App architecture](docs/03-architecture/app-architecture.md)                                              |
| 7     | Build sequence and repo integration | [Build plan](docs/04-engineering/build-plan.md)                                                           |
| 8     | Decisions and blockers              | [Assumptions and open decisions](docs/assumptions-and-open-decisions.md), [ADR index](docs/adr/README.md) |
| 9     | Traceability                        | [Requirements traceability](docs/requirements-traceability.md)                                            |
| 10    | Delivery state                      | [Progress](docs/progress.md)                                                                              |

Key evidence documents:

- [Piece 0 reference screenshots](docs/evidence/piece-0/) — six Chromium captures: English/Amharic, light/dark,
  empty/sample, 200% Amharic, and 720 px wide. All are overflow-free with zero console errors.
- [Phase 0 PDF/Ethiopic spike](docs/testing/phase-0-pdf-ethiopic-spike.md) — x86_64 Chromium/Playwright rendering,
  embedded Noto Sans Ethiopic, selectable Amharic, tagged PDF, median 248 ms.
- [Phase 0 equipment data spike](docs/testing/phase-0-equipment-data-spike.md) — v2.38.0 release integrity, schema gap,
  provenance, strict free-text profile, credential scan.
- [v2.38.0 equipment import contract](docs/04-engineering/equipment-import-contract-v2.38.0.md) — frozen acceptance
  boundary, quarantine rules, synthetic fixtures.

---

## Monorepo Structure (pnpm + Turborepo)

```
cctv-tech-assistant/
├── apps/
│   ├── mobile/                    # Expo/React Native (Android APK + iOS PWA build)
│   └── admin/                     # React + Vite PWA (desktop browser for managers)
├── packages/
│   ├── api-client/                # Generated OpenAPI client + runtime helpers
│   ├── shared-types/              # Zod schemas + TS types for API, DB, sync, domain
│   ├── ui-tokens/                 # Design tokens (colors, spacing, radius, typography) — accent B
│   ├── config/                    # Validated env schema (Zod), feature flags, build-time constants
│   ├── db-schema/                 # Prisma schema + migrations + seed scripts
│   ├── auth-utils/                # Token storage, refresh, device identity, crypto helpers
│   ├── sync-engine/               # Offline SQLite, outbox, pull/push, conflict resolution, attachment sync
│   ├── equipment-core/            # Search, filters, provenance, compatibility rules, fixtures
│   ├── report-core/               # PDF template engine, bilingual renderer, signing, metadata
│   ├── coverage-core/             # DORI/IEC 62676-4 engine, camera placement, exports
│   ├── sizing-core/               # Bandwidth, storage, POE, power calculators
│   ├── quote-core/                # BOM, ETB pricing, tax, discount, bilingual quote PDF
│   ├── commission-core/           # Checklists, evidence capture, sign-off, test vectors
│   └── identification-core/       # QR/barcode, OCR pipeline, resolver, confidence scoring
├── tools/
│   ├── import-scripts/            # ch-bas importer, dry-run, quarantine, publish, rollback
│   ├── spike-runners/             # Reproducible spike scripts (PDF, SQLite, device-key, etc.)
│   └── generators/                # OpenAPI → client, Prisma → Zod, token → platform files
├── infra/
│   ├── docker/                    # docker-compose.yml for local Postgres, Redis, MinIO, mailpit
│   ├── terraform/                 # Oracle Always Free + optional paid infra
│   ├── k8s/                       # Helm charts for API, worker, admin (pilot → prod)
│   └── scripts/                   # Provisioning, backup, restore, rotate-secrets
├── docs/                          # All documentation (source of truth)
├── spikes/                        # Phase 0 evidence artifacts
├── .github/workflows/             # CI: lint, typecheck, test, build, sbom, licence, deploy
├── turbo.json                     # Turborepo pipeline
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.base.json
├── .eslintrc.cjs
├── .prettierrc
├── .env.example
├── .gitignore
├── IMPLEMENTATION_GUIDE.md        # Piece-by-piece build order (16 pieces)
└── LICENSE
```

---

## Quick Start

```bash
# Prerequisites: Node 20.x for Expo SDK 50 commands (Node 26 breaks config-plugin ESM resolution),
# pnpm 9+, Docker
git clone <repo-url>
cd cctv-tech-assistant
pnpm install
cp .env.example .env.local
# Edit .env.local with your values

# Start local infrastructure
docker compose -f infra/docker/docker-compose.yml up -d

# Generate Prisma client & run migrations
pnpm db:generate
pnpm db:migrate

# Run CI checks locally
pnpm lint
pnpm typecheck
pnpm test:unit
pnpm build
pnpm format:check
pnpm check:contrast   # must pass (accent B tokens)
pnpm check:design:all # must pass (no banned patterns)
pnpm docs:links       # must resolve

# Start development
pnpm dev              # runs configured apps in parallel via Turbo
```

### Apps

| App              | Command                            | State                                                     |
| ---------------- | ---------------------------------- | --------------------------------------------------------- |
| Mobile (Expo)    | `pnpm --filter @cctv/mobile start` | Piece 0 Today reference only; no navigation or API        |
| Admin PWA (Vite) | `pnpm --filter @cctv/admin dev`    | Configuration only; `src` is empty, so no admin UI exists |
| API (NestJS)     | Not scaffolded                     | No `apps/api`; no OpenAPI document or server              |

---

## Key Technical Decisions (from ADRs)

| ADR  | Decision                                                       | Impact                                                                      |
| ---- | -------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 0002 | Android-first, signed direct APK; iPhone PWA companion         | Expo `eas build --platform android`; PWA from `admin` build                 |
| 0003 | NestJS modular monolith                                        | Single deployable API; modules map to job stages                            |
| 0004 | PostgreSQL + Prisma, expand/contract migrations                | `db-schema` package owns schema; zero-downtime deploys                      |
| 0005 | Job file aggregate + stage machine                             | Lead → Survey → Design → Quote → Install → Commission → Handover → Maintain |
| 0006 | Offline SQLite + outbox, no blind LWW                          | Per-entity conflict policy; manual for money/gates/evidence                 |
| 0007 | Device identity + challenge/response                           | Hardware-backed keystore; no camera/NVR credentials in MVP                  |
| 0008 | Entitlements now, payments deferred                            | No payment UI/schema; `entitlements` table only                             |
| 0009 | Oracle Always Free pilot                                       | Autonomous DB, Compute, Object Storage via Terraform                        |
| 0010 | Equipment import pinned v2.38.0, contract + fixtures           | Import blocked until OD-011/B-009 close                                     |
| 0011 | Chromium HTML→PDF (Playwright); `@react-pdf/renderer` fallback | ARM64 spike required                                                        |
| 0013 | No camera/NVR credentials in MVP                               | `equipment-core` strips `configs`; `identification-core` never stores creds |
| 0014 | PWA companion scope                                            | Read-only, honest limitation messaging                                      |
| 0019 | Token-only design system                                       | `ui-tokens` package; accent B; Direction approval gate                      |

---

## Non-Negotiable Quality Gates

1. **Bilingual from day 1** — every string in `i18n` packages; Amharic = LTR.
2. **Money = integer minor units (ETB cents)** — never float.
3. **UTC storage, ET timezone display** — `Africa/Addis_Ababa`.
4. **Metric units only** — no imperial.
5. **No credentials in MVP** — auth tokens only; `configs` withheld.
6. **Provenance on every spec** — `source_url`, `last_verified`, `verification_state`.
7. **Design tokens only** — no hex in components; accent B enforced.
8. **No gradients/pills/badges/emoji/side stripes** — ESLint rule + design scan.
9. **Accessibility** — contrast ≥ 4.5:1; touch target ≥ 48 dp; 100%/200% font scaling.
10. **Offline-first** — every create/update goes to outbox; reads from SQLite.
11. **Tenant isolation** — every API call scoped to `organization_id`; RLS in Postgres.
12. **Audit trail** — every mutating action writes `audit_events`.

---

## Implementation Guide

See [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) for the 16-piece build order, cross-cutting concerns, DoD
checklist, first sprint plan, resource register, and risk mitigation.

---

## Contributing

1. Read the [master prompt](CCTV_Technician_Assistant_Master_AI_Coding_Agent_Prompt.md) and the 17-page product
   specification (see `docs/01-product/app-requirements.md` for the extracted requirements).
2. Review the [ADR index](docs/adr/README.md) — most are Proposed; do not assume acceptance.
3. Follow the [repository conventions](docs/04-engineering/repository-conventions.md).
4. All PRs must pass CI: lint, typecheck, unit tests, contrast, design scan, security, licence.
5. Update `docs/progress.md` with evidence links after every piece.

---

## Licence

Proprietary — all rights reserved. See [LICENSE](LICENSE) for terms.

---

## Contact

Product owner: _not yet recorded_  
Technical lead: _not yet assigned_  
Security contact: _not yet assigned_

---

**This README is the orientation document. The source of truth is the documentation in `docs/`.**
