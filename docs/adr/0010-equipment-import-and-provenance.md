# ADR-0010: Equipment Import and Provenance

- Status: Proposed
- Date: 2026-12-07; spike evidence added 2026-12-08
- Owner/decision-maker: Product/data/legal
- Related requirements: EQP-001..014; OD-011; B-009
- Related research: equipment intelligence note; repository survey;
  [Phase 0 equipment data spike](../testing/phase-0-equipment-data-spike.md);
  [v2.38.0 import contract](../04-engineering/equipment-import-contract-v2.38.0.md)

## Context

The product needs a broad equipment catalogue but must not fabricate specifications or overclaim compatibility.
`ch-bas/cctv-camera-database` is a large CC0-data source with camera/NVR/RTSP data, but it has count drift, free-text
fields, trademark caveats, and a GitHub licence metadata mismatch.

The v2.38.0 spike measured release integrity and data quality. All published asset digests match the GitHub release and
`release-metadata.json`; counts match metadata (30,218 cameras, 4,544 recorders); CSV IDs match JSON. It also found a
release-specific schema gap: the published camera schema rejects 26,234 of its own release records only because three
generated fields (`sensor_size_inch`, `substream_count`, `substream_max_resolution`) are not declared. An extended
contract that declares those fields passes all 30,218 records. The spike also found 24 source-empty cameras, one
duplicate brand/model pair, two camera/recorder ID collisions, 10 recorder-like camera records, and substantial
free-text ambiguity. A targeted scan also found credential-related text in upstream `configs`, `community_notes`,
`release_notes`, and `features`; those fields cannot be published raw.

## Decision

- Use `ch-bas/cctv-camera-database` as a **pinned data source**, not a runtime dependency.
- Pin tag/commit/checksum; import the published release assets (not the moving branch) into staging; validate;
  normalize; quarantine; curator review; publish atomically.
- Preserve raw records and record-level source URLs; every displayed spec inherits the record's provenance and
  `last_verified`. Do not fabricate per-field provenance that the source does not provide.
- Use an explicit release-specific schema contract that declares the three generated release fields; do not disable
  `additionalProperties` globally or accept an untested validation exception.
- Use the [v2.38.0 import contract](../04-engineering/equipment-import-contract-v2.38.0.md) as the frozen acceptance
  boundary: positive public-field allow-list, namespaced keys, hard-quarantine rules, and synthetic contract fixtures.
- Namespace equipment identifiers by entity type (camera and recorder are separate key spaces); the release contains two
  identical camera/recorder IDs.
- Parse free-text numerics with a strict grammar; ambiguous values never feed calculations. Only explicit single/range
  values enter the calculation allow-list; everything else stays display-only.
- Quarantine records without provenance and records with identity conflicts; do not delete or auto-merge them.
- Withhold `configs`, `community_notes`, `release_notes`, and `notes` from public output; scan every publishable string
  for credentials and escape all upstream text.
- Publish our own counts; do not repeat upstream marketing counts.
- No compatibility boolean; use
  `documented_compatible | likely_compatible_test_required | known_limitation | insufficient_data` with evidence.
- No manufacturer logos, marketing images, default credentials, or price data.
- Keep a correction/takedown path; re-check licence/trademark policy before public launch.
- NVR/RTSP data may ship only with clear "reference" labels and no credential content. The release drops the raw NVR
  `added` field; do not claim it from release data.

## Alternatives considered

- **Build the catalogue manually:** higher quality but too slow/expensive for MVP.
- **Use StrixCamDB:** CC BY-NC 4.0; rejected for commercial use.
- **Scrape vendor sites at runtime:** legal/operational/SSRF risk; rejected.
- **No catalogue:** weakens equipment intelligence and quote seeding; rejected.

## Consequences

Positive: broad starting point, provenance, offline search, quote seeding. The release-integrity and schema checks are
now reproducible.

Negative: data cleanup/curation is ongoing; legal/trademark review; upstream can change. The publishable
strict-calculation subset is much smaller than the raw record count: 9,357 records (30.96%) meet the combined core +
provenance + strict focal/FOV/IP profile, and 24 cameras lack sources entirely.

Security: treat upstream as untrusted input; validate size/schema/strings; never execute upstream scripts in production.
Do not publish raw `configs` or narrative fields; scan for credentials and escape all text.

## Validation

- **Executed 2026-12-08:** release asset and member checksum verification; published and extended-schema validation;
  ID/duplicate/namespace scan; provenance scan; strict free-text profile; NVR release-vs-raw comparison; CSV-vs-JSON
  comparison; targeted credential scan. Evidence:
  [Phase 0 equipment data spike](../testing/phase-0-equipment-data-spike.md),
  `spikes/phase-0/equipment-data/results.json`.
- **Contract and fixtures defined 2026-12-08:**
  [v2.38.0 import contract](../04-engineering/equipment-import-contract-v2.38.0.md), synthetic
  `spikes/phase-0/equipment-data/fixtures.json` (20 cases). These are specification aids, not importer test evidence.
- **Still required before approval:** import dry run with quarantine report, publication, and rollback; execute the
  contract fixtures in a real test suite; owner/legal review of CC0/trademark/takedown policy; reconsider source or
  scope if quality/rights fail.

## Approval

No approval recorded. Proposed; OD-011/B-009 must close before public catalogue use. The 2026-12-08 spike is engineering
evidence only and does not approve the source, the import, or any published catalogue.
