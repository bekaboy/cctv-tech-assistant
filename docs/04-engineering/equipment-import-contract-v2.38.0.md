# Equipment Import Contract: `ch-bas/cctv-camera-database` v2.38.0

**Status:** Proposed; frozen to release v2.38.0. **Not import approval.**  
**Date:** 2026-12-08  
**Owner/decision-maker:** Product/data/legal  
**Related:** [ADR-0010](../adr/0010-equipment-import-and-provenance.md),
[Phase 0 equipment data spike](../testing/phase-0-equipment-data-spike.md),
[synthetic fixtures](../../spikes/phase-0/equipment-data/fixtures.json), OD-011, B-009, EQP-001..014.

This contract defines what a future importer must accept, reject, quarantine, withhold, and publish for the pinned
v2.38.0 release. No importer, staging database, catalogue, API, or UI exists yet. Nothing in this document authorizes
publication.

---

## 1. Authority and precedence

1. Owner/legal approval of the source, attribution/takedown policy, and NVR/RTSP scope (`OD-011`, `B-009`) overrides
   this contract.
2. This contract and the published JSON Schemas define the validation boundary.
3. The [spike evidence](../testing/phase-0-equipment-data-spike.md) defines the measured baseline and the expected
   defect counts.
4. Upstream data is untrusted input. It is not authority for a specification, compatibility claim, price, availability
   statement, or legal conclusion.

If any pinned digest, count, or schema changes, **stop the run**. Do not silently adapt. Treat a new upstream release as
a new contract and a new spike.

---

## 2. Source manifest and integrity

**Repository:** `ch-bas/cctv-camera-database`  
**Tag:** `v2.38.0`  
**Commit:** `41d32787190c409b3be7c9d5da59aaf0a3cf3908`  
**Commit date:** 2026-12-06T14:55:21+01:00  
**Release metadata generated:** 2026-12-06T13:55:47.995Z  
**Access date for this contract:** 2026-12-08

### 2.1 Inputs

| Input                   |      Bytes | SHA-256                                                            | Role                          |
| ----------------------- | ---------: | ------------------------------------------------------------------ | ----------------------------- |
| `cameras.json`          | 74,757,812 | `9e3607d079e6efd9cb3437b064a789965056bda266f03dfefd500c5988190aab` | **Canonical camera import**   |
| `nvrs.json`             |  8,310,892 | `c49af6f33936be199d71bb80136fefa3987b3ebcadc359b963432457c84e43fe` | **Canonical recorder import** |
| `release-metadata.json` |      1,016 | `3b48a315207ed65da09ee7eb6a0c87bd8d6250618c4fb8c59c446a774a30fa4d` | Manifest and count check      |
| `cameras.csv`           |  3,638,762 | `876b072929b75608f614bd1dff8532848412f23213015ae311b30477f97fefad` | Reconciliation only           |
| `nvrs.csv`              |    847,785 | `24aa8311d035b0850b38b01fe9d514d1ba7b5cd937597dce4662c84e9aaf648e` | Reconciliation only           |
| `cameras.zip`           |  5,569,488 | `be36e20e912823ec697f83bc2b79cb5658ee4cd889e442ef9a15027c7c6208c0` | Archive/member check only     |

Pinned repository files used for validation:

| File                        | SHA-256                                                            |
| --------------------------- | ------------------------------------------------------------------ |
| `LICENSE`                   | `1a611d9e25eace18cc2eef7b577b08d24e6101f02f145b19be6d8478b4e71333` |
| `package.json`              | `da96e0fa4f193af7c01305a543cfa41be3ece74815438475dbff216b3fb2b843` |
| `schema/camera.schema.json` | `a97b3e19f8ae4a6651ff22c8d56dc5746569acce8ec76af1acae299640757629` |
| `schema/nvr.schema.json`    | `8a9c8879633eecd785e0aefa2ad75aa3109fb488903fd21a52bea0613d0354ef` |
| `data/nvrs.json`            | `7f2a16296801a131566cc2c596d3d1e8f7589c1d7f4be64fdc5b47fe19ba6764` |

**Reference-only / out of scope for v2.38.0 import:**

- `data/rtsp-patterns.json` is pinned and hashed but not part of this contract.
- `data/model-enrichment.json` is not a release asset and is not an import input.
- Raw `data/nvrs.json` is needed only if the lost `added` field is ever approved for use. It is not a publication input
  in this contract.
- CSV files are projections, not the record source.

### 2.2 Mandatory checks before parsing records

1. File sizes and SHA-256 match §2.1 exactly.
2. `release-metadata.json` reports `version: 2.38.0`, tag `v2.38.0`, the pinned commit, `camera_count: 30218`, and
   `recorder_count: 4544`.
3. Every metadata file entry matches the downloaded asset's size and SHA-256.
4. `cameras.zip` contains the expected release members; the archive is not unpacked over the canonical inputs.
5. Camera and recorder JSON roots are arrays; source IDs match `^[a-z0-9]+(-[a-z0-9]+)*$`; IDs are unique within each
   entity type.
6. CSV row count and ID set match JSON; CSV content is not used to create records.
7. No upstream script is executed. No HTML from upstream is rendered. JSON is parsed with a streaming or bounded parser.
8. Record-level untrusted-input limits are enforced: maximum 100 MB for `cameras.json`, 20 MB for `nvrs.json`, JSON
   depth 8, single string 4,000 code points, 50,000 camera records, and 10,000 recorder records. A breach stops the run.

---

## 3. Schema contract

### 3.1 Camera schema

Use the published `schema/camera.schema.json` (JSON Schema Draft 2020-12) with `additionalProperties: false`, plus
exactly three declared release-generated fields:

| Field                      | Schema type    | Release constraints                                           | Publication class                 |
| -------------------------- | -------------- | ------------------------------------------------------------- | --------------------------------- |
| `sensor_size_inch`         | number         | `> 0`; measured 0.1538–1.3333; flag values above 2 for review | `display_only` (upstream-derived) |
| `substream_count`          | integer        | `>= 0`; measured 0–5; flag values above 8 for review          | `display_only` (upstream-derived) |
| `substream_max_resolution` | string or null | `^[0-9]{2,5}\s?x\s?[0-9]{2,5}$` when not null; null allowed   | `display_only` (unparsed text)    |

All other properties remain governed by the published schema. Do not globally disable `additionalProperties`, and do not
accept an undeclared field “because the release has it.”

### 3.2 Recorder schema

Use `schema/nvr.schema.json` as published. All 4,544 records pass. No extra generated fields are permitted.

### 3.3 Application-level validation

These checks are required even when the JSON Schema passes:

- `brand` and `model` are non-blank after trimming; preserve original display casing.
- `sources` is a non-empty array of absolute `http` or `https` URLs with a public host. Reject URLs with userinfo,
  localhost, link-local, or private-network hosts.
- `last_verified` is a valid ISO date (`YYYY-MM-DD`), not in the future, and not before 2000-01-01. Dates older than 24
  months are published with a stale-source warning, not silently dropped.
- Numeric values used for calculations are finite; reject `NaN`, infinity, and numeric strings that were not explicitly
  parsed by the allow-list in §6.
- Strings containing NUL or disallowed control characters are rejected or normalized before storage; never pass them to
  a renderer.
- Every publishable string is HTML-escaped at render time. No upstream string is treated as markup.

### 3.4 Generated fields are not source facts

The three generated fields are upstream-derived and have no field-level source URL. Store them as `display_only` with an
`upstream_derived` label. Do not use them in coverage, sizing, DORI, power, storage, or quote calculations until a
curator records separate evidence and promotes the field.

---

## 4. Identity and namespacing

### 4.1 Canonical source keys

- Camera: `camera:<source-id>`
- Recorder: `recorder:<source-id>`

The source ID is preserved exactly after validating its pattern; it is never rewritten, slugged again, or truncated.
Namespaced keys are unique within their entity type and may repeat across entity types. The release proves this is
necessary: `escam-pvr601` and `escam-pvr602` exist in both camera and recorder collections.

### 4.2 Duplicate identity

Normalize brand and model for comparison only: Unicode NFKC, case-fold, collapse whitespace, and normalize
hyphen/underscore variants. Preserve the original strings for display.

If two records in the same entity type share a normalized brand+model:

- Create an `identity_conflict` group containing both namespaced source keys and a field-level diff.
- Keep both raw records.
- **Publish neither** until a curator resolves the conflict. This preserves the future
  `(brand, normalized_model, catalogue_version)` uniqueness rule without auto-merging or deleting data.
- Never auto-select a winner by field count, status, or completeness.

At v2.38.0 there is one such group: `rvi-2ncd2089-3-6-14` and `rvi-2ncd2089-3-6-14-1`. Both are held.

### 4.3 Classification review

Camera records whose ID, model, brand, or source page implies a recorder (`nvr`, `dvr`, `xvr`, `pvr`, `recorder`,
`encoder`) are flagged `classification_review` and held from publication. At v2.38.0 there are 10 such records: seven
ESCAM PVR models and three Avtron `AM-SF…-PVR1` fisheye models.

A curator may resolve a flag as `camera`, `recorder`, or `exclude`. Do not auto-reclassify.

### 4.4 Idempotency and change detection

- Compute a stable `record_hash` over the canonicalized raw record (sorted keys, UTF-8, no insignificant whitespace).
- Same namespaced source key + same hash: no-op.
- Same key + different hash: stage the new raw record as a new import revision and mark `source_changed`.
- A changed record that would alter a published calculation field requires review before publication; display-only
  changes may publish with the new catalogue version.
- Re-running the same import must not create duplicate models, sources, or raw records.

---

## 5. Provenance contract

This release provides **record-level** sources, not per-field sources. Every published field inherits the record's
sources unless a curator later adds separate field evidence. Do not fabricate per-field provenance.

- Store every source URL and the record's `last_verified` date.
- Store the namespaced source key, import run ID, contract version, parser version, raw record hash, and release/asset
  identity.
- A camera with empty `sources` is hard-quarantined as `source_missing`; at v2.38.0 there are 24 (Bosch, Cohu,
  EverFocus, HOLOWITS).
- An invalid source URL is hard-quarantined as `source_invalid`; there are 0 at v2.38.0.
- A recorder with empty `sources` is hard-quarantined; there are 0 at v2.38.0.
- The release drops the raw NVR `added` field. Store `added = null` with `source_field_absent`; do not infer it from
  `last_verified`, the release date, or file order.
- Do not present the upstream README/`COVERAGE.md` counts as our catalogue counts. Publish computed counts with the
  catalogue version.

Every import run records: repository, tag, commit, `release-metadata.json` hash, each asset digest, contract version,
parser version, start/end time, actor, record counts by entity/kind, validation summary, quarantine counts by reason,
publishable counts, and the resulting catalogue version or failure.

---

## 6. Publication and calculation policy

### 6.1 Field states

| State               | Meaning                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `calculation_ready` | Explicit, unambiguous, within the allow-list; may feed sizing/coverage/quote calculations after any required review |
| `display_only`      | Shown as source text with a label; never used in calculations                                                       |
| `review_hold`       | Raw value retained; not published in the normal catalogue until a curator resolves the flag                         |
| `hard_quarantine`   | Record not published at all until the blocking defect is resolved                                                   |

### 6.2 Public-field allow-list

Publish only the following fields (subject to the scans below):

**Camera:** `source_key`, `brand`, `model`, `aliases`, `type`, `connectivity`, `power_source`, `resolution`,
`video.codecs`, `video.max_fps`, `video.streams`, `sensor`, `lens`, `field_of_view_deg` (raw plus parsed label),
`night_vision`, `ptz`, `power` (excluding credentials), `storage`, `protocols`, `ip_rating`, `ik_rating`, `audio`,
`operating_temp_c`, `dimensions_mm`, `weight_g`, `release_year`, `end_of_sale_year`, `end_of_support_year`,
`environment`, `soc`, `ndaa_compliant` (only if legal approves the display), `cloud_dependency`, `markets`,
`generation`, `status`, `network`, `sources`, `last_verified`.

**Recorder:** `source_key`, `brand`, `model`, `aliases`, `kind`, `series`, `channels`, `analog_formats`, `bandwidth`,
`video`, `storage`, `network`, `poe`, `protocols`, `compatible_cameras` (unresolved IDs display only as source text; no
compatibility boolean), `power`, `form_factor`, `dimensions_mm`, `weight_g`, `operating_temp_c`, `ndaa_compliant` (legal
gate), `cloud_dependency`, `status`, `release_year`, `alarm`, `audio`, `usb_ports`, `remote_connections`,
`weight_condition`, `sources`, `last_verified`.

**Withheld from public output:**

- `configs` (RTSP templates, setup notes, potential default credentials).
- `community_notes`, `release_notes`, and camera/recorder `notes`.
- `features` until the credential scan in §6.4 passes; publish as “source claim,” never as our verification.
- Any field value that fails the credential scan.
- Manufacturer logos, marketing images, prices, and default credentials.

Retain withheld raw data privately for provenance and future curator review. Do not return it from public APIs or bundle
it into the APK.

### 6.3 Strict free-text allow-list

Only the following forms may become `calculation_ready`. Everything else stays `display_only` or `review_hold`. Raw text
is always preserved.

| Field                 | Allowed form                                                                                                                                                           |                              v2.38.0 coverage | Everything else                                                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------: | --------------------------------------------------------------------------------------------------------------------------- |
| Field of view         | Exactly one explicit horizontal single value or horizontal range, using `horizontal`/`horiz`/`h` or the explicit `horizontal:` forms implemented in the spike analyzer |              12,698 of 23,006 filled (55.19%) | Display-only: bare single/range, multi-segment, diagonal-only, pan/tilt-only, ambiguous, no number                          |
| Operating temperature | One pure numeric range with an optional `non-condensing` suffix; low ≤ high; both values within −80…100 °C                                                             | 25,174 clean plausible; 22 outside the screen | `review_hold` for out-of-range or reversed; display-only for qualified/multi text                                           |
| Dimensions            | Clean 3-axis mm, diameter+axis mm, or axis-labelled 3-axis mm                                                                                                          |              17,435 of 24,051 filled (72.49%) | Display-only: ambiguous 2-axis, multiple variants, imperial/mixed, single diameter, other; `review_hold` for `?` corruption |
| Lens focal length     | One single focal length or one explicit range in mm; strip documented words such as `fixed`, `varifocal`, `zoom`, `motorized`                                          |              23,033 of 26,605 filled (86.57%) | Display-only: multi-lens/channel, unparsed, no numeric                                                                      |
| IP rating             | Exactly one `IP[0-6][0-9]`                                                                                                                                             |                                        23,790 | Display-only: multiple values, conditional/non-standard, absent                                                             |
| IK rating             | Exactly one `IK00`–`IK11`                                                                                                                                              |                                        10,281 | Absent; invalid is a schema/data defect                                                                                     |
| Resolution            | Numeric megapixels; use width×height only as a consistency check                                                                                                       |   30,218 MP present; 27,453 with width+height | `review_hold` if MP differs from width×height by >10% and >0.15 MP, or MP > 200                                             |

Additional rules:

- Do not repair values. `112 ? x 81 H mm`, `IPX3`, `90 (wide) to 32 (tele)`, and `-40 to 550` remain visibly unparsed or
  flagged, not silently corrected.
- The `varifocal` boolean is not trusted. A parsed single/range focal value may be calculation-ready; a conflicting or
  missing flag is a separate review flag.
- Multi-sensor, multi-channel, and multi-lens records stay display-only even if one segment looks parseable.
- A source value that cannot be parsed is not an error to hide; show “unparsed source text” and keep it out of
  calculations.
- No unit conversion for imperial/mixed dimensions in v1. Store the raw string and do not invent millimetres.
- No resolution “correction,” no weight outlier deletion, no merged brand/model identity.

### 6.4 Credential and markup scan

Before any publication:

1. Scan every publishable string for literal credential pairs, password assignments, userinfo in URLs, default-login
   phrases, and RTSP/HTTP URLs with embedded credentials.
2. Hold the affected field or record for review; never log the matched secret.
3. Exclude `configs`, `community_notes`, `release_notes`, and `notes` globally, as required by §6.2.
4. HTML-escape all output. Do not render upstream HTML, Markdown links from free text, or `<script>` content.
5. Re-run the scan on every import. A clean v2.38.0 scan does not authorize future releases.

The targeted spike scan found credential-related text in 339 camera `configs` records, 29 camera `features` records, 11
camera `release_notes` records, 2 camera `community_notes` records, and 3 recorder `features` records. It is not an
exhaustive secret scan.

---

## 7. Quarantine, review, and publication gates

| Reason code                 |                        v2.38.0 baseline | Disposition                                                          |
| --------------------------- | --------------------------------------: | -------------------------------------------------------------------- |
| `source_missing`            |                              24 cameras | Hard quarantine; not published                                       |
| `source_invalid`            |                                       0 | Hard quarantine if found                                             |
| `schema_invalid`            | 0 after extended camera contract; 0 NVR | Hard quarantine                                                      |
| `identity_conflict`         |                     1 group / 2 cameras | Hold both; no auto-merge                                             |
| `classification_review`     |                              10 cameras | Hold until curator classifies                                        |
| `credential_text`           |                   Field-level, see §6.4 | Withhold field/record; no secret in logs                             |
| `temperature_out_of_bounds` |                              22 cameras | Review hold for numeric promotion; raw text may be shown as unparsed |
| `dimension_corrupt`         |                              29 cameras | Review hold for numeric promotion; never parse `?`                   |
| `fov_ambiguous`             |                          10,308 cameras | Display-only                                                         |
| `ip_multi_or_conditional`   |                             866 cameras | Display-only                                                         |
| `resolution_mismatch`       |                             682 cameras | Review flag; do not correct                                          |
| `weight_outlier`            |                   45 cameras over 50 kg | Context review; not auto-rejected                                    |
| `varifocal_conflict`        |                             237 cameras | Flag conflict; parsed focal value may still be calculation-ready     |
| `nvr_channels_empty`        |                           208 recorders | Publish capacity as unknown, never zero                              |
| `nvr_added_absent`          |                         4,544 recorders | Store null; do not infer                                             |

Publication gates:

- OD-011/B-009 closed with recorded owner/legal approval.
- Import run `validated` with zero unresolved hard-quarantine records in the publish set.
- Quarantine and conflict reports generated and reviewed.
- Credential scan clean for every public field.
- Computed counts and field coverage generated from our data.
- Catalogue version checksum and rollback target recorded.
- No publication from the release alone; the release is input, not approval.

---

## 8. Recorder-specific rules

- Import all three kinds: NVR 3,296; hybrid 936; DVR 312.
- `channels` is required but may be `{}`. An empty object means **unknown capacity**, never 0.
- If `channels.total` is present, show it as the source-stated total. If it is absent, show the provided `ip`/`analog`
  values separately. Do not sum them into an inferred total.
- Do not infer `added`. The release has no such field; only the pinned raw repository file carries it, and this contract
  does not use that file for publication.
- `compatible_cameras` is a source claim. Resolve a value only if it matches a namespaced camera source key; otherwise
  keep it unresolved or omit it. Never emit a compatibility boolean.
- NVR `notes` are withheld like other narrative fields.

---

## 9. Import run and catalogue version

Required run manifest fields:

`source_repo`, `source_tag`, `source_commit`, `release_metadata_sha256`, `asset_name`, `asset_sha256`,
`contract_version`, `parser_version`, `downloaded_at`, `started_at`, `completed_at`, `actor`, `record_counts`,
`validation_summary`, `quarantine_counts`, `publishable_counts`, `catalogue_version_id`, `status`.

Status sequence: `fetched → validated → staged → published → rolled_back` (or `failed`). A run may not jump from
`fetched` to `published`.

Catalogue versions are monotonic. Each version records the source commit, contract/parser versions, computed
camera/recorder counts, checksum, published-at time, and a delta summary. Clients cache by version. Rollback restores
the prior active version and preserves the failed run for audit.

---

## 10. Acceptance tests for the future importer

The synthetic fixtures in
[`spikes/phase-0/equipment-data/fixtures.json`](../../spikes/phase-0/equipment-data/fixtures.json) are the starting
contract tests. They are synthetic and contain no upstream records or real credentials.

Minimum acceptance checks:

1. Pinned size/digest/metadata/count checks pass; a one-byte change fails the run.
2. Extended camera schema validates 30,218/30,218; published camera schema fails only the known 26,234 root
   `additionalProperties` cases; NVR validates 4,544/4,544.
3. Camera/recorder keys are namespaced; the two ESCAM collisions remain distinct and valid.
4. The 24 source-empty cameras are quarantined and absent from the publish set.
5. The RVi duplicate group holds both records and publishes neither.
6. The 10 recorder-like cameras are held for classification review.
7. The 208 empty-channel recorders publish “unknown,” not zero; `added` is null.
8. Free-text allow-list counts match the pinned baseline or a reviewed parser change is recorded.
9. Public payloads contain no `configs`, narrative fields, credentials, or unescaped HTML.
10. Re-running the same import is idempotent; a changed record is versioned and reviewed.
11. Rollback restores the prior catalogue version.
12. No upstream README/`COVERAGE.md` count appears as a product count.

Passing these tests does not approve the source or the catalogue. OD-011/B-009 remain separate gates.

---

## 11. Fixtures

The fixture file defines synthetic cases for:

- a valid camera with generated fields;
- generated `substream_max_resolution: null`;
- source-empty and invalid-source quarantine;
- schema-invalid record;
- duplicate brand/model conflict;
- camera/recorder ID collision;
- recorder-like camera classification review;
- ambiguous FOV, implausible temperature, corrupt dimensions, multi-value IP;
- varifocal flag conflict and resolution mismatch;
- credential-bearing `configs` and HTML-bearing feature text;
- empty NVR channels and absent `added`.

Each case carries the expected schema result, publish disposition, calculation-ready fields, withheld fields, and flags.
The fixture file is a specification aid, not test evidence; no importer exists yet.

---

## 12. Open decisions and exclusions

- OD-011/B-009: source approval, attribution/takedown policy, licence/trademark review.
- Whether NVR/RTSP data ships in the first catalogue release.
- Whether `features` or any narrative field ever becomes public, and under what redaction/review standard.
- Whether `ndaa_compliant` is displayed; it is a geopolitical/legal claim, not a technical measurement.
- Whether raw NVR `added` is imported from the pinned repository file; this contract says no for v1.
- Per-field provenance and curator verification workflow; this release supplies record-level sources only.
- Stale-source threshold and display treatment.
- Search ranking, aliases, and offline bundle size.
- Amharic translation of equipment terms and labels; no catalogue copy is approved for Amharic yet.

**This contract is Proposed. It does not approve the source, the import, any catalogue version, or any published
specification.**
