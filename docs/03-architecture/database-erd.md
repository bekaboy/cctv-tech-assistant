# Database ERD and Data Dictionary

**Status:** Proposed schema; no migration exists.  
**Database:** PostgreSQL 18, Prisma-managed.  
**Date:** 2026-12-07  
**Related:** architecture §6, ADR-0004, ADR-0005, ADR-0006, ADR-0010.

---

## 1. Conventions

| Concern      | Rule                                                                                                                   |
| ------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Primary keys | UUID; prefer UUIDv7 if verified end-to-end, else UUIDv4                                                                |
| Tenant key   | `organization_id` on every tenant-owned table; indexed                                                                 |
| Timestamps   | `timestamptz`, UTC; server-set `created_at`/`updated_at`                                                               |
| Money        | `amount_minor BIGINT` + `currency CHAR(3)`; no floats                                                                  |
| Measurements | `numeric` + unit enum/column; canonical metric                                                                         |
| Versions     | Integer `version` for optimistic concurrency                                                                           |
| Deletes      | Soft delete/archive for operational records; no hard delete of evidence, audit, issued quotes, approvals, test results |
| JSONB        | Flexible survey answers, assumptions, provider payloads, non-primary specs only                                        |
| Audit        | Append-only; application users cannot mutate                                                                           |
| Files        | Metadata in PostgreSQL; bytes in private object storage                                                                |
| Search       | PostgreSQL full-text/trigram for equipment; no external search engine in MVP                                           |
| Naming       | `snake_case` tables/columns; plural table names                                                                        |

---

## 2. Entity groups

| Group             | Tables                                                                                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Identity          | `users`, `auth_identities`, `refresh_tokens`, `device_installations`, `device_challenges`, `mfa_credentials`, `password_reset_tokens`                                                      |
| Organization      | `organizations`, `organization_memberships`, `invitations`, `entitlement_snapshots`, `support_access_grants`                                                                               |
| Customer/site/job | `customers`, `customer_contacts`, `sites`, `jobs`, `job_assignments`, `job_stage_events`, `stage_exceptions`, `job_comments`                                                               |
| Survey            | `surveys`, `survey_camera_positions`, `survey_photos`, `survey_sections`                                                                                                                   |
| Design            | `design_versions`, `design_cameras`, `coverage_results`, `assumption_sets`, `coverage_standard_versions`, `coverage_thresholds`                                                            |
| Sizing/BOM        | `sizing_snapshots`, `bom_lines`                                                                                                                                                            |
| Quote             | `quotes`, `quote_versions`, `quote_lines`, `quote_decisions`                                                                                                                               |
| Install           | `install_tasks`, `install_deviations`, `ip_allocations`                                                                                                                                    |
| Commission        | `commissioning_runs`, `commissioning_tests`, `test_results`, `test_exceptions`                                                                                                             |
| Assets/handover   | `assets`, `asset_events`, `handover_acceptances`, `report_exports`                                                                                                                         |
| Maintenance       | `maintenance_plans`, `maintenance_visits`, `maintenance_findings`                                                                                                                          |
| Equipment         | `brands`, `equipment_models`, `equipment_specs`, `model_aliases`, `model_sources`, `equipment_raw_records`, `equipment_import_runs`, `equipment_catalogue_versions`, `correction_requests` |
| Files/audit       | `files`, `file_links`, `audit_events`, `change_log`, `idempotency_keys`, `processed_sync_operations`                                                                                       |
| Operations        | `feature_flags`, `announcements`, `release_metadata`, `job_queue_metadata`                                                                                                                 |

---

## 3. ERD

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERSHIPS : has
  USERS ||--o{ ORGANIZATION_MEMBERSHIPS : joins
  USERS ||--o{ DEVICE_INSTALLATIONS : registers
  ORGANIZATIONS ||--o{ INVITATIONS : sends
  ORGANIZATIONS ||--o{ ENTITLEMENT_SNAPSHOTS : receives
  ORGANIZATIONS ||--o{ SUPPORT_ACCESS_GRANTS : grants

  ORGANIZATIONS ||--o{ CUSTOMERS : owns
  CUSTOMERS ||--o{ CUSTOMER_CONTACTS : has
  CUSTOMERS ||--o{ SITES : has
  SITES ||--o{ JOBS : hosts
  ORGANIZATIONS ||--o{ JOBS : owns
  USERS ||--o{ JOB_ASSIGNMENTS : assigned
  JOBS ||--o{ JOB_ASSIGNMENTS : includes
  JOBS ||--o{ JOB_STAGE_EVENTS : records
  JOBS ||--o{ STAGE_EXCEPTIONS : allows
  JOBS ||--o{ JOB_COMMENTS : has

  JOBS ||--o| SURVEYS : captures
  SURVEYS ||--o{ SURVEY_SECTIONS : contains
  SURVEYS ||--o{ SURVEY_CAMERA_POSITIONS : contains
  SURVEYS ||--o{ SURVEY_PHOTOS : attaches

  JOBS ||--o{ DESIGN_VERSIONS : designs
  DESIGN_VERSIONS ||--o{ DESIGN_CAMERAS : contains
  DESIGN_CAMERAS ||--o{ COVERAGE_RESULTS : calculates
  DESIGN_VERSIONS ||--o{ ASSUMPTION_SETS : uses
  COVERAGE_STANDARD_VERSIONS ||--o{ COVERAGE_THRESHOLDS : defines
  COVERAGE_RESULTS }o--|| COVERAGE_STANDARD_VERSIONS : follows

  DESIGN_VERSIONS ||--o{ BOM_LINES : produces
  JOBS ||--o{ SIZING_SNAPSHOTS : sizes

  JOBS ||--o{ QUOTES : prices
  QUOTES ||--o{ QUOTE_VERSIONS : versions
  QUOTE_VERSIONS ||--o{ QUOTE_LINES : contains
  QUOTE_VERSIONS ||--o{ QUOTE_DECISIONS : decided

  JOBS ||--o{ INSTALL_TASKS : executes
  JOBS ||--o{ INSTALL_DEVIATIONS : records
  JOBS ||--o{ IP_ALLOCATIONS : allocates

  JOBS ||--o{ COMMISSIONING_RUNS : verifies
  COMMISSIONING_RUNS ||--o{ TEST_RESULTS : records
  COMMISSIONING_RUNS ||--o{ TEST_EXCEPTIONS : allows

  JOBS ||--o{ ASSETS : creates
  ASSETS ||--o{ ASSET_EVENTS : history
  JOBS ||--o{ HANDOVER_ACCEPTANCES : accepts
  JOBS ||--o{ REPORT_EXPORTS : reports

  ASSETS ||--o{ MAINTENANCE_PLANS : plans
  MAINTENANCE_PLANS ||--o{ MAINTENANCE_VISITS : schedules
  MAINTENANCE_VISITS ||--o{ MAINTENANCE_FINDINGS : finds

  BRANDS ||--o{ EQUIPMENT_MODELS : makes
  EQUIPMENT_MODELS ||--o{ EQUIPMENT_SPECS : has
  EQUIPMENT_MODELS ||--o{ MODEL_ALIASES : aliases
  EQUIPMENT_MODELS ||--o{ MODEL_SOURCES : sourced
  EQUIPMENT_IMPORT_RUNS ||--o{ EQUIPMENT_RAW_RECORDS : stages
  EQUIPMENT_CATALOGUE_VERSIONS ||--o{ EQUIPMENT_MODELS : publishes
  EQUIPMENT_MODELS ||--o{ CORRECTION_REQUESTS : corrects

  FILES ||--o{ FILE_LINKS : linked
  JOBS ||--o{ FILE_LINKS : attaches
  ORGANIZATIONS ||--o{ AUDIT_EVENTS : audits
  ORGANIZATIONS ||--o{ CHANGE_LOG : syncs
  ORGANIZATIONS ||--o{ IDEMPOTENCY_KEYS : dedupes
  DEVICE_INSTALLATIONS ||--o{ PROCESSED_SYNC_OPERATIONS : processes
```

---

## 4. Table definitions

### 4.1 Identity and organization

#### `users`

| Column                     | Type        | Constraints                    |
| -------------------------- | ----------- | ------------------------------ |
| `id`                       | uuid        | PK                             |
| `email`                    | citext      | unique, not null               |
| `password_hash`            | text        | not null (Argon2id)            |
| `display_name`             | text        | not null                       |
| `phone`                    | text        | null                           |
| `locale`                   | text        | `am`/`en`, default `am`        |
| `status`                   | text        | `active`/`suspended`/`deleted` |
| `created_at`, `updated_at` | timestamptz | not null                       |

Index: `lower(email)` unique; `status`.

#### `auth_identities`

Optional provider identities (future SSO). Columns: `id`, `user_id`, `provider`, `provider_subject`, `created_at`;
unique `(provider, provider_subject)`.

#### `refresh_tokens`

`id`, `user_id`, `session_id`, `device_id`, `token_hash` (unique), `family_id`, `issued_at`, `expires_at`, `revoked_at`,
`replaced_by_id`, `reuse_detected_at`, `ip_hash`, `user_agent_hash`.

Indexes: `(user_id, expires_at)`, `(family_id)`, `(token_hash)`.

#### `device_installations`

`id`, `user_id`, `organization_id`, `device_name`, `platform`, `app_version`, `public_key`/`secret_hash`, `status`,
`last_seen_at`, `created_at`, `revoked_at`.

Unique: `(user_id, device_name)` maybe; index `(organization_id, status)`.

#### `device_challenges`

`id`, `device_id`, `challenge_hash`, `expires_at`, `consumed_at`, `created_at`. One-time use.

#### `organizations`

`id`, `name`, `country` (default `ET`), `timezone` (default `Africa/Addis_Ababa`), `status`, `created_at`, `updated_at`.

#### `organization_memberships`

`id`, `organization_id`, `user_id`, `role` (`owner`/`admin`/`supervisor`/`technician`/`viewer`), `status`, `created_at`,
`updated_at`; unique `(organization_id, user_id)`.

#### `invitations`

`id`, `organization_id`, `email`, `role`, `token_hash`, `expires_at`, `accepted_at`, `created_by`, `created_at`.

#### `entitlement_snapshots`

`id`, `organization_id`, `features` jsonb, `seats`, `status`, `issued_at`, `expires_at`, `grace_until`, `signature`,
`created_at`.

#### `support_access_grants`

`id`, `organization_id`, `granted_to_user_id`, `granted_by`, `scope` jsonb, `reason`, `ticket_ref`, `expires_at`,
`revoked_at`, `created_at`.

### 4.2 Customer, site, job

#### `customers`

`id`, `organization_id`, `name`, `type` (`residential`/`commercial`/`industrial`/`government`/`other`), `notes`,
`created_at`, `updated_at`, `archived_at`.

Index: `(organization_id, name)`.

#### `customer_contacts`

`id`, `customer_id`, `name`, `role`, `phone`, `email`, `is_primary`, `created_at`.

#### `sites`

`id`, `organization_id`, `customer_id`, `name`, `address_line1`, `address_line2`, `city`, `region`, `country`,
`latitude`, `longitude`, `access_notes`, `created_at`, `updated_at`, `archived_at`.

Index: `(organization_id, customer_id)`, `(organization_id, name)`.

#### `jobs`

| Column                     | Type        | Constraints                                             |
| -------------------------- | ----------- | ------------------------------------------------------- |
| `id`                       | uuid        | PK                                                      |
| `organization_id`          | uuid        | FK organizations, not null                              |
| `customer_id`              | uuid        | FK customers, not null                                  |
| `site_id`                  | uuid        | FK sites, not null                                      |
| `reference`                | text        | unique per org                                          |
| `title`                    | text        | not null                                                |
| `job_type`                 | text        | `survey`/`installation`/`service`/`maintenance`/`mixed` |
| `current_stage`            | text        | enum                                                    |
| `status`                   | text        | `active`/`on_hold`/`completed`/`archived`               |
| `version`                  | integer     | not null, default 1                                     |
| `project_group_id`         | uuid        | null                                                    |
| `created_by`               | uuid        | FK users                                                |
| `created_at`, `updated_at` | timestamptz | not null                                                |

Unique: `(organization_id, reference)`. Indexes: `(organization_id, updated_at desc)`,
`(organization_id, current_stage)`, `(organization_id, site_id)`.

#### `job_assignments`

`id`, `job_id`, `user_id`, `role`, `assigned_at`; unique `(job_id, user_id)`.

#### `job_stage_events`

`id`, `job_id`, `from_stage`, `to_stage`, `actor_id`, `reason`, `gate_snapshot` jsonb, `occurred_at`, `client_time`,
`server_time`, `version_before`, `version_after`.

Append-only. Index `(job_id, occurred_at)`.

#### `stage_exceptions`

`id`, `job_id`, `stage`, `requirement_key`, `reason`, `scope`, `approved_by`, `approved_at`, `expires_at`, `created_at`.

#### `job_comments`

`id`, `job_id`, `author_id`, `body`, `visibility` (`internal`/`customer`), `created_at`, `edited_at`.

### 4.3 Survey

#### `surveys`

`id`, `job_id` unique, `template_version`, `status`, `completeness` jsonb, `version`, `created_at`, `updated_at`.

#### `survey_sections`

`id`, `survey_id`, `section_key`, `answers` jsonb, `unknowns` jsonb, `updated_at`; unique `(survey_id, section_key)`.

#### `survey_camera_positions`

`id`, `survey_id`, `zone`, `purpose`, `mounting_surface`, `mounting_height_m`, `target_distance_m`, `power_notes`,
`network_notes`, `obstructions`, `light_notes`, `state` (`complete`/`missing`/`unknown`), `version`, `created_at`,
`updated_at`.

#### `survey_photos`

`id`, `survey_id`, `camera_position_id` null, `file_id`, `caption`, `captured_at`, `created_at`.

### 4.4 Design and coverage

#### `design_versions`

`id`, `job_id`, `version`, `status` (`draft`/`review`/`approved`/`superseded`), `assumption_set_id`, `created_by`,
`created_at`, `approved_by`, `approved_at`.

Unique `(job_id, version)`.

#### `design_cameras`

`id`, `design_version_id`, `survey_camera_position_id` null, `equipment_model_id` null, `label`, `purpose`,
`mounting_height_m`, `target_distance_m`, `sensor_width_mm`, `sensor_height_mm`, `resolution_px_w`, `resolution_px_h`,
`focal_length_mm`, `notes`, `version`, `created_at`, `updated_at`.

#### `coverage_standard_versions`

`id`, `standard_key`, `display_name_en`, `display_name_am`, `source_reference`, `source_edition`, `effective_date`,
`status` (`draft`/`reviewed`/`active`/`retired`), `reviewed_by`, `reviewed_at`.

#### `coverage_thresholds`

`id`, `standard_version_id`, `purpose_key`, `min_px_per_m`, `max_px_per_m`, `label_en`, `label_am`, `notes`; unique
`(standard_version_id, purpose_key)`.

#### `coverage_results`

`id`, `design_camera_id`, `standard_version_id`, `formula_version`, `hfov_deg`, `vfov_deg`, `coverage_width_m`,
`px_per_m`, `state` (`pass`/`marginal`/`fail`/`insufficient_data`/`exception`), `inputs` jsonb, `assumptions` jsonb,
`computed_at`.

#### `assumption_sets`

`id`, `organization_id`, `name`, `values` jsonb, `version`, `created_at`.

### 4.5 Sizing, BOM, quote

#### `sizing_snapshots`

`id`, `job_id`, `design_version_id` null, `kind` (`storage`/`bandwidth`/`poe`/`ups`/`cable`/`lens`), `inputs` jsonb,
`result` jsonb, `formula_version`, `assumptions` jsonb, `created_by`, `created_at`.

Immutable; edits create a new row.

#### `bom_lines`

`id`, `design_version_id`, `equipment_model_id` null, `description`, `quantity`, `unit`, `category`, `source`
(`catalogue`/`manual`), `created_at`.

#### `quotes`

`id`, `job_id`, `status` (`draft`/`issued`/`accepted`/`declined`/`expired`/`superseded`), `current_version`,
`created_at`, `updated_at`.

#### `quote_versions`

`id`, `quote_id`, `version`, `status`, `currency` (`ETB`), `subtotal_minor`, `tax_minor`, `total_minor`, `tax_state`
(`not_configured`/`configured`/`exempt`), `terms`, `valid_until`, `issued_at`, `issued_by`, `pdf_file_id`, `created_at`.

Unique `(quote_id, version)`. Issued versions immutable.

#### `quote_lines`

`id`, `quote_version_id`, `description`, `quantity` numeric, `unit`, `unit_price_minor`, `line_total_minor`, `category`,
`sort_order`, `sizing_snapshot_id` null, `equipment_model_id` null.

#### `quote_decisions`

`id`, `quote_version_id`, `decision` (`accepted`/`declined`/`negotiation`), `actor_name`, `actor_role`, `note`,
`signature_file_id` null, `decided_at`, `created_at`.

No payment status.

### 4.6 Install, commission, handover, maintenance

#### `install_tasks`

`id`, `job_id`, `title`, `description`, `status` (`todo`/`in_progress`/`blocked`/`done`), `assignee_id`, `due_at`,
`sort_order`, `version`, `created_at`, `updated_at`.

#### `install_deviations`

`id`, `job_id`, `design_camera_id` null, `description`, `reason`, `effect`, `evidence_file_id` null, `status`
(`draft`/`review`/`approved`/`rejected`), `created_by`, `reviewed_by`, `created_at`.

#### `ip_allocations`

`id`, `job_id`, `device_label`, `ip_address` inet, `vlan`, `notes`, `created_at`; unique `(job_id, ip_address)`.

#### `commissioning_runs`

`id`, `job_id`, `status` (`draft`/`in_progress`/`passed`/`failed`/`signed_off`), `template_version`, `started_at`,
`completed_at`, `signed_off_by`, `signed_off_at`, `version`.

#### `commissioning_tests`

`id`, `commissioning_run_id`, `test_key`, `title`, `method`, `expected`, `unit`, `required`, `sort_order`.

#### `test_results`

`id`, `commissioning_test_id`, `value`, `unit`, `state` (`pass`/`fail`/`not_applicable`/`exception`), `evidence_file_id`
null, `notes`, `measured_by`, `measured_at`, `created_at`.

Append-only.

#### `test_exceptions`

`id`, `test_result_id`, `reason`, `scope`, `approved_by`, `approved_at`, `created_at`.

#### `assets`

`id`, `organization_id`, `job_id`, `site_id`, `equipment_model_id` null, `label`, `serial`, `location`, `qr_token`
unique, `installed_at`, `state`, `created_at`, `updated_at`.

#### `asset_events`

`id`, `asset_id`, `event_type`, `actor_id`, `data` jsonb, `occurred_at`.

#### `handover_acceptances`

`id`, `job_id`, `customer_name`, `customer_role`, `signature_file_id` null, `accepted_at`, `language`, `notes`,
`created_at`.

#### `maintenance_plans`

`id`, `asset_id` null, `site_id`, `job_id` null, `frequency`, `next_due_at`, `status`, `created_at`, `updated_at`.

#### `maintenance_visits`

`id`, `maintenance_plan_id`, `job_id` null, `scheduled_at`, `completed_at`, `technician_id`, `status`, `notes`.

#### `maintenance_findings`

`id`, `maintenance_visit_id`, `finding`, `action`, `parts`, `follow_up_at`, `created_at`.

### 4.7 Equipment

#### `brands`

`id`, `name`, `normalized_name` unique, `created_at`.

#### `equipment_models`

`id`, `brand_id`, `model`, `normalized_model`, `device_type`, `resolution_mp`, `sensor_format`, `lens_min_mm`,
`lens_max_mm`, `field_of_view_deg`, `night_vision`, `power_source`, `poe_standard`, `ip_rating`, `ik_rating`,
`operating_temp_min_c`, `operating_temp_max_c`, `dimensions_mm` jsonb, `weight_g`, `markets` text[], `release_year`,
`end_of_sale_year`, `end_of_support_year`, `status`, `last_verified_at`, `source_url`, `catalogue_version_id`,
`raw_record_id`, `created_at`, `updated_at`.

Unique `(brand_id, normalized_model, catalogue_version_id)`. Indexes: GIN trigram/tsvector on brand/model/aliases;
`(device_type)`, `(resolution_mp)`, `(status)`.

#### `equipment_specs`

`id`, `model_id`, `key`, `value_text`, `value_number`, `unit`, `value_type`, `source_url`, `verification_state`,
`created_at`; unique `(model_id, key)`.

#### `model_aliases`

`id`, `model_id`, `alias`, `normalized_alias`, `source`, `reviewed_at`; unique `(normalized_alias, source)`.

#### `model_sources`

`id`, `model_id`, `url`, `publisher`, `retrieved_at`, `upstream_last_verified`, `content_hash`, `source_type`.

#### `equipment_raw_records`

`id`, `import_run_id`, `source_key`, `raw_json` jsonb, `record_hash`, `created_at`.

#### `equipment_import_runs`

`id`, `source_repo`, `source_tag`, `source_commit`, `asset_name`, `asset_sha256`, `downloaded_at`, `record_counts`
jsonb, `validation_summary` jsonb, `quarantine_count`, `published_version`, `actor`, `status`, `created_at`,
`completed_at`.

#### `equipment_catalogue_versions`

`id`, `version`, `source_commit`, `published_at`, `counts` jsonb, `checksum`, `delta_summary` jsonb, `status`
(`staged`/`active`/`rolled_back`).

#### `correction_requests`

`id`, `model_id`, `field`, `current_value`, `proposed_value`, `evidence_url`, `status`
(`open`/`review`/`accepted`/`rejected`), `submitted_by`, `reviewed_by`, `created_at`.

### 4.8 Files, audit, sync

#### `files`

`id`, `organization_id`, `bucket`, `object_key`, `file_name`, `mime`, `size_bytes`, `sha256`, `status`
(`pending`/`available`/`quarantined`/`deleted`), `created_by`, `created_at`, `finalized_at`.

#### `file_links`

`id`, `file_id`, `entity_type`, `entity_id`, `purpose`, `created_at`; unique
`(file_id, entity_type, entity_id, purpose)`.

#### `audit_events`

`id`, `organization_id`, `actor_id` null, `action`, `entity_type`, `entity_id`, `before` jsonb, `after` jsonb,
`ip_hash`, `user_agent_hash`, `trace_id`, `created_at`.

Append-only; index `(organization_id, created_at)`, `(actor_id, created_at)`.

#### `change_log`

`id` bigserial, `organization_id`, `entity_type`, `entity_id`, `operation` (`upsert`/`delete`), `version`, `payload`
jsonb, `changed_at`; index `(organization_id, id)`.

#### `idempotency_keys`

`id`, `organization_id`, `actor_id`, `route`, `key`, `request_hash`, `response_status`, `response_body_hash`,
`expires_at`, `created_at`; unique `(organization_id, key)`.

#### `processed_sync_operations`

`id`, `organization_id`, `device_id`, `op_id` unique, `operation_type`, `entity_id`, `status`, `result` jsonb,
`processed_at`.

### 4.9 Operations

`feature_flags`, `announcements`, `release_metadata`, `job_queue_metadata` are simple operational tables; no customer
data beyond an organization scope where needed.

---

## 5. Integrity rules

1. A job's customer, site, and organization must be consistent.
2. An asset must reference the job and design/quote version that produced it.
3. Quote totals are recalculated server-side; client totals are never trusted.
4. A test result cannot be deleted; retests append.
5. An issued quote version is immutable.
6. A stage event references previous/next stages; illegal transitions are rejected.
7. A file link cannot cross organization boundaries.
8. Equipment aliases are unique within a normalized source scope.
9. A catalogue version cannot be edited after activation; create a new version.
10. `change_log` is append-only; no update/delete by application roles.
11. Idempotency keys are unique per organization; reuse with a different payload returns 409.
12. A support grant cannot exceed its scope/expiry; every use is audited.

---

## 6. Index baseline

- `jobs (organization_id, updated_at desc)`, `(organization_id, current_stage)`, `(organization_id, site_id)`.
- `job_stage_events (job_id, occurred_at)`.
- `quote_versions (quote_id, version)`.
- `test_results (commissioning_run_id, created_at)`.
- `assets (organization_id, site_id)`, `assets (qr_token)` unique.
- `files (organization_id, created_at)`.
- `change_log (organization_id, id)`.
- `equipment_models` GIN trigram on searchable text; selective filter indexes.
- `audit_events (organization_id, created_at)`, `(actor_id, created_at)`.
- `processed_sync_operations (organization_id, device_id, processed_at)`.

Indexes must be justified by query patterns and checked with `EXPLAIN`; no speculative sprawl.

---

## 7. Retention

| Data class                 | Proposed retention                           | Notes                              |
| -------------------------- | -------------------------------------------- | ---------------------------------- |
| Account/organization       | Life of account + legal retention            | Deletion request path              |
| Customer/site              | Life of relationship + legal retention       | Minimize                           |
| Job/design/quote           | Contract/dispute period; define with counsel | Issued quotes/acceptances retained |
| Evidence photos/signatures | Job retention + dispute hold                 | Consent/notice                     |
| Test results/assets        | Asset life + service history                 | Append-only                        |
| Audit                      | Longer of policy/legal requirement           | Immutable                          |
| Generated PDFs             | Per report policy; regenerate on demand      | Hash/source versions retained      |
| Sync/idempotency           | Short operational window (e.g. 30–90 days)   | Proposed; tune                     |
| Payment (future)           | Statutory/accounting period                  | Not in current scope               |

Exact periods require legal/owner approval (OD-016).

---

## 8. Migration order (proposed)

1. Identity/organization.
2. Customer/site/job/stage events.
3. Survey.
4. Equipment/catalogue (needed by design/quote).
5. Design/coverage/sizing/BOM.
6. Quote.
7. Install/commission.
8. Assets/handover/maintenance.
9. Files/audit/change log/idempotency.
10. Operations/admin.

Each migration is expand/contract; no destructive change in the same release as the code that stops using it.

---

## 9. Open items

- Full column-level dictionary for every table (this document covers core fields).
- Exact retention periods.
- UUIDv7 support verification.
- Whether `change_log` payloads store full snapshots or deltas.
- Whether equipment catalogue versions are global or per-organization overlays.
- Row-level security vs application repository scope (application scope proposed; RLS as defense-in-depth later).
- Partitioning for `audit_events`/`change_log` at scale (not needed for pilot).

**Status:** Proposed. No migration has been generated or applied.
