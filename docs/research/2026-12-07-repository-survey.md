# Repository Survey: CCTV, Field Service, and Supporting Libraries

**Question:** Which open-source repositories and datasets can make CCTV Technician Assistant more useful without
creating licence, security, or data-quality risk?

**Date accessed:** 2026-12-07  
**Method:** GitHub REST API metadata, repository `LICENSE`/`package.json`, README/schema review, and prior schema
inspection. Counts and stars are snapshots, not quality claims.  
**Status:** Research input. No repository is an approved dependency until an ADR and licence review are recorded.

---

## 1. Decision summary

| Repository                                                                                      | Licence (verified)                                                                                                   | Role in this product                                                             | Decision                                                                             |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [`ch-bas/cctv-camera-database`](https://github.com/ch-bas/cctv-camera-database)                 | CC0-1.0 for data (`LICENSE`, `package.json`); GitHub API reports `NOASSERTION`; trademarks remain with manufacturers | Equipment catalogue seed: cameras, NVRs, RTSP patterns, provenance, source links | **Recommended data source, pinned import.** Not a runtime dependency.                |
| [`agsh/onvif`](https://github.com/agsh/onvif)                                                   | MIT                                                                                                                  | Future read-only ONVIF diagnostics and device information                        | **Candidate for Phase 3**, behind an adapter, not MVP.                               |
| [`netbox-community/netbox`](https://github.com/netbox-community/netbox)                         | Apache-2.0                                                                                                           | Reference for site/rack/network/cable documentation; possible future integration | **Pattern reference; integration deferred.**                                         |
| [`netbox-community/devicetype-library`](https://github.com/netbox-community/devicetype-library) | CC0-1.0                                                                                                              | Network device type data for switches/routers/NVRs in site documentation         | **Candidate data source for Phase 3**, pinned and normalized.                        |
| [`Nozbe/WatermelonDB`](https://github.com/Nozbe/WatermelonDB)                                   | MIT                                                                                                                  | Offline database alternative                                                     | **Rejected for MVP.** Keep Expo SQLite + explicit outbox.                            |
| [`powersync-ja/powersync-js`](https://github.com/powersync-ja/powersync-js)                     | Apache-2.0                                                                                                           | Sync engine alternative                                                          | **Rejected for MVP.** Adds service dependency and sync semantics we must own anyway. |
| [`grokability/snipe-it`](https://github.com/grokability/snipe-it)                               | AGPL-3.0                                                                                                             | Asset register, QR labels, maintenance patterns                                  | **Pattern reference only.** No code copied.                                          |
| [`docusealco/docuseal`](https://github.com/docusealco/docuseal)                                 | AGPL-3.0                                                                                                             | Signature/acceptance flow patterns                                               | **Pattern reference only.** No code copied.                                          |
| [`invoiceninja/invoiceninja`](https://github.com/invoiceninja/invoiceninja)                     | Elastic License 2.0 (ELv2)                                                                                           | Quote/invoice UX and document patterns                                           | **Pattern reference only.** Source-available, not open source; no code copied.       |
| [`osdp-dev/libosdp`](https://github.com/osdp-dev/libosdp)                                       | Apache-2.0                                                                                                           | Future OSDP access-control diagnostics                                           | **Future candidate**, no MVP integration.                                            |
| [`leosac/access-control`](https://github.com/leosac/access-control)                             | AGPL-3.0                                                                                                             | Access-control domain reference                                                  | **Pattern reference only.** No code copied.                                          |
| [`bytedreamer/Aporta`](https://github.com/bytedreamer/Aporta)                                   | EPL-2.0                                                                                                              | Physical access controller reference                                             | **Pattern reference only.** No integration.                                          |
| [`Samic8/camera-coverage-planner`](https://github.com/Samic8/camera-coverage-planner)           | MIT                                                                                                                  | Coverage-cone interaction and blind-spot UX                                      | **UX reference only.** 0 stars, new project; do not depend on it.                    |
| [`StrixCamDB`](https://github.com/StrixCamDB/StrixCamDB)                                        | CC BY-NC 4.0 (per prior review; re-check)                                                                            | Camera data                                                                      | **Rejected for commercial use.** Non-commercial licence.                             |
| `xyktech17/CCTV_Layout_Planner`, `WesWuy/lv-crew`                                               | No clear licence found in prior review                                                                               | Layout/field-service ideas                                                       | **Rejected as dependencies.** Unclear rights.                                        |

**Governing rule:** a repository may be used in one of four ways:

1. **Runtime dependency** — installed package, licence and security reviewed, SBOM recorded.
2. **Data source** — pinned commit/tag, checksum, provenance, QA, and trademark review.
3. **Pattern reference** — read for ideas, never copy code, markup, assets, or copy text.
4. **Rejected** — licence, quality, security, or maintenance risk.

No repository in this survey is approved for production use yet. The recommended equipment source and the design system
are the two decisions that most affect the build.

---

## 2. Equipment intelligence: `ch-bas/cctv-camera-database`

### 2.1 Verified facts

- Latest release at access: **`v2.38.0`**, published **2026-12-06**, tag commit
  **`41d32787190c409b3be7c9d5da59aaf0a3cf3908`**.
- `package.json` name/version/licence: `cctv-camera-database`, `2.38.0`, `CC0-1.0`.
- `LICENSE` is the CC0 1.0 Universal dedication and explicitly says the dedication applies to **spec data**; brand
  names, model names, and trademarks remain with their owners and are used for identification.
- GitHub API licence metadata still reports **`NOASSERTION`**. This is a metadata mismatch, not necessarily a different
  licence. Record both facts at import.
- README claims **30,218 cameras across 239 brands**. The auto-generated `COVERAGE.md` (last updated 2026-09-25) reports
  **24,975 cameras across 217 brands**. The counts are inconsistent and stale relative to each other. **Validate the
  actual imported count; do not repeat either number as a product claim.**
- **Verification update 2026-12-08:** the pinned release assets were downloaded and hashed; the release contains exactly
  **30,218 cameras and 4,544 recorders**, matching `release-metadata.json`. The published schema does not match the
  release output; see the [equipment data spike](../testing/phase-0-equipment-data-spike.md). This confirms the release
  count, not source accuracy or import approval.
- Data files include `data/cameras.json` (~75.6 MB), `data/cameras.csv` (~3.6 MB), `data/nvrs.json` (~8.4 MB),
  `data/rtsp-patterns.json` (~649 KB), plus `model-enrichment.json`.
- Schemas: `schema/camera.schema.json`, `schema/nvr.schema.json`.
- Required camera fields: `id`, `brand`, `model`, `type`, `resolution`.
- Required NVR fields: `id`, `brand`, `model`, `kind`, `channels`, `sources`, `last_verified`.
- Camera fields include `sensor`, `lens`, `field_of_view_deg`, `night_vision`, `power`, `power_source`, `connectivity`,
  `protocols`, `storage`, `environment`, `ip_rating`, `ik_rating`, `dimensions_mm`, `weight_g`, `operating_temp_c`,
  `features`, `markets`, `sources`, `last_verified`, `status`, `release_year`, `end_of_sale_year`,
  `end_of_support_year`, `cloud_dependency`, `ndaa_compliant`, `ptz`, `audio`, `video`, `configs`, `aliases`,
  `community_notes`.
- NVR fields include `channels`, `poe`, `bandwidth`, `storage`, `video`, `protocols`, `remote_connections`,
  `compatible_cameras`, `form_factor`, `power`, `sources`, `last_verified`.
- The repository contains its own source-checking, staleness, lint, coverage, RTSP-pattern build, and packaging scripts.
  These are useful QA references even if we do not run them in production.

### 2.2 Why it is useful

- It is the broadest free starting point for model-level search, identification, comparison, and quote line seeding.
- It carries `sources` and `last_verified`, which support the product's "honest equipment intelligence" principle.
- NVR data supports recorder/channel/storage checks.
- RTSP patterns can support future "how do I get the stream?" guidance, but only as a clearly labelled reference, never
  as a credential or a guaranteed compatibility claim.
- Its "missing is better than invented" README stance matches the product's evidence rules.

### 2.3 Risks that must be engineered for

| Risk                      | Evidence                                                                                                         | Control                                                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Licence metadata mismatch | `package.json`/`LICENSE` say CC0; GitHub API says `NOASSERTION`                                                  | Store both; obtain written confirmation if the owner requires it; pin the tag and checksum.                                                     |
| Trademarks                | LICENSE names remain manufacturer property                                                                       | Use nominative identification only; no logos; no implied endorsement; legal review before public catalogue.                                     |
| Count drift               | README 30,218/239 vs COVERAGE 24,975/217                                                                         | Count at import; display "imported models" from our own database, not upstream marketing.                                                       |
| Free-text numeric fields  | Prior inspection found values such as `field_of_view_deg`, `dimensions_mm`, `operating_temp_c` stored as strings | Parse with a strict parser, keep the raw string, quarantine ambiguous values, and never feed unparsed values into safety-critical calculations. |
| Incomplete fields         | Coverage report shows gaps (e.g. IK rating, streams, dimensions)                                                 | Show "Not supplied"; do not infer.                                                                                                              |
| Source staleness          | `last_verified` varies; upstream data changes                                                                    | Display verification date; re-import on a schedule; mark superseded models.                                                                     |
| Compatibility overclaim   | RTSP patterns and `compatible_cameras` are not proof of integration                                              | Label as "reference pattern" or "reported"; require test evidence for `documented_compatible`.                                                  |
| Supply-chain risk         | Large JSON downloads and scripts                                                                                 | Fetch only pinned release assets over HTTPS; checksum; scan; never execute upstream scripts in production.                                      |
| Data poisoning            | Community-editable upstream                                                                                      | Treat as untrusted input; stage, validate, review, publish atomically.                                                                          |

### 2.4 Recommended use

1. Import a **pinned snapshot** into a staging schema.
2. Normalize only fields we can validate; preserve raw records and source URLs.
3. Publish a versioned catalogue to the API and mobile cache.
4. Use it for search, model detail, quote line seeding, and NVR/channel context.
5. Do **not** use it to claim compatibility, firmware features, default credentials, or current market availability.
6. Put every displayed specification behind a provenance row: source, last verified, imported at, confidence state.

See [Equipment intelligence](2026-12-07-equipment-intelligence.md) and
[ADR-0010](../adr/0010-equipment-import-and-provenance.md).

---

## 3. ONVIF and diagnostics: `agsh/onvif`

- **Licence:** MIT (verified via GitHub API).
- **What it is:** TypeScript-first ONVIF client for Node.js; useful for device information, capabilities, media
  profiles, and future read-only diagnostics.
- **Why it is useful:** it could replace hand-written SOAP/ONVIF code for a future "read-only device check" feature, and
  its TypeScript shape fits the backend.
- **Why it is not MVP:** ONVIF discovery and device access require an authorized customer network, credential handling,
  camera/NVR compatibility testing, and a security review. The product currently stores **no camera/NVR credentials**
  (proposed D-013). Adding this without a vault, authorization scope, and audit trail would create a high-risk
  capability.
- **Decision:** keep as a **Phase 3 candidate** behind a `DiagnosticsAdapter` interface. No import in MVP. No network
  scanning from the mobile app. Any future implementation must be read-only by default, explicitly authorized,
  rate-limited, and tested on an isolated lab network.
- **Alternatives:** vendor-specific APIs and manual configuration guidance. Those are more work but avoid a false
  universal-compatibility claim.

See [ADR-0020](../adr/0020-onvif-and-diagnostics-boundary.md).

---

## 4. Site and network documentation: NetBox and the device-type library

- **NetBox** (Apache-2.0) is a mature source of truth for sites, racks, devices, interfaces, IP addresses, VLANs, and
  cables. It is a reference for the _shape_ of future site/network documentation, not a dependency.
- **`netbox-community/devicetype-library`** (CC0-1.0) contains community-sourced device type definitions. It could
  enrich a future network-equipment catalogue for switches, routers, and NVRs.
- **Product use:** Phase 3 site documentation, cable schedules, IP allocation views, and installer handover packs. It
  does not replace the job file or the equipment catalogue.
- **Risks:** network device data is not CCTV-specific; manufacturers and model names are trademarks; imports need the
  same provenance/QA gate as the camera data. A full NetBox integration is out of scope until a pilot customer asks for
  it.

See [Integrations](2026-12-07-integrations.md).

---

## 5. Offline sync alternatives: WatermelonDB and PowerSync

| Option                      | Licence               | Strength                                                                                                                  | Why not selected for MVP                                                                                                                     |
| --------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Expo SQLite + custom outbox | Expo/MIT dependencies | Direct control of schema, migrations, operation semantics, conflict policy, and test vectors; already in the architecture | More code to own; must prove durability, concurrency, and conflict behavior                                                                  |
| WatermelonDB                | MIT                   | Reactive local database, sync primitives, mature React Native usage                                                       | Adds a second data model and sync abstraction; our conflict rules are domain-specific (quotes, gates, evidence), not generic row sync        |
| PowerSync                   | Apache-2.0            | Managed sync engine, offline-first patterns                                                                               | Adds a service/provider dependency, cost/ops surface, and sync semantics that still need domain conflict handling; not justified for a pilot |

**Decision:** keep the explicit SQLite + outbox design. Re-evaluate only if measured sync complexity or bug rates
justify a change, and record a superseding ADR.

---

## 6. Field-service, asset, quote, and signature patterns

These projects are **pattern references only**. Their licences are incompatible with copying code into a proprietary
product without legal review.

| Project      | Licence  | What to learn                                                                  | What not to do                                                                                                                              |
| ------------ | -------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Snipe-IT     | AGPL-3.0 | Asset lifecycle, check-in/out, QR labels, maintenance history, audit views     | Do not copy code, schema, or UI; AGPL obligations are incompatible with the intended distribution model unless the whole product is opened. |
| DocuSeal     | AGPL-3.0 | Signing ceremony, field placement, audit trail, completion certificate         | Do not copy code or templates; design our own acceptance record and audit events.                                                           |
| InvoiceNinja | ELv2     | Quote/invoice versioning, line items, tax presentation, client portal patterns | Source-available, not open source; no code copying; ELv2 restricts hosted-service use.                                                      |

The product still needs its own quote, acceptance, asset, and maintenance models because they are tied to the job-file
stage gates and evidence rules. These repositories validate patterns, not architecture.

---

## 7. Access control: OSDP, Leosac, Aporta

- **`osdp-dev/libosdp`** (Apache-2.0) is a C library for the Open Supervised Device Protocol. It could support future
  access-control diagnostics.
- **`leosac/access-control`** (AGPL-3.0) is a full physical access-control system. Pattern reference only.
- **`bytedreamer/Aporta`** (EPL-2.0) is an access controller. Pattern reference only.
- **Product boundary:** access control is a **future expansion**, not MVP. The current product's job file, asset
  register, and site survey can record access-control scope (doors, readers, controllers, credentials policy) without
  integrating hardware. Any future integration needs a separate ADR, security review, and likely partner hardware.
- **Why not integrate now:** credential handling, door-control safety, tamper/alarm semantics, and regulatory
  expectations are materially different from CCTV documentation. A shallow integration would create risk without proving
  customer value.

See [ADR-0021](../adr/0021-access-control-deferral.md).

---

## 8. Coverage and layout planners

| Project                          | Licence                          | Use                                                                                                                    |
| -------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `Samic8/camera-coverage-planner` | MIT                              | UX reference for FOV cones, blind spots, neighbour privacy, layout comparison. 0 stars, new; no production dependency. |
| `xyktech17/CCTV_Layout_Planner`  | No clear licence in prior review | Rejected as a dependency; possible visual reference only.                                                              |
| `WesWuy/lv-crew`                 | No clear licence in prior review | Rejected as a dependency.                                                                                              |

The coverage engine is a **pure domain package** with tested formulas, not a copy of a UI project. The UI can learn from
how these tools draw cones and compare layouts, but the calculations, standards configuration, and evidence snapshots
are ours.

---

## 9. PDF and font libraries

The PDF decision is separate and release-blocking. Summary:

- `@react-pdf/renderer` (MIT) and `pdf-lib` (MIT) are viable Node libraries, but Ethiopic shaping must be proven.
- Playwright/Chromium HTML-to-PDF supports tagged PDF and outlines; it is **not** full PDF/UA by itself.
- WeasyPrint and Typst have stronger PDF/UA-related support but add Python/Rust tooling and operational risk.
- Noto Sans Ethiopic (OFL-1.1) and Abyssinica SIL (OFL-1.1) are candidate fonts; Ethiopic is LTR but requires proper
  OpenType shaping.

See [PDF and Ethiopic](2026-12-07-pdf-and-ethiopic.md) and [ADR-0011](../adr/0011-pdf-generation-and-ethiopic-fonts.md).

---

## 10. How these repositories make the app more useful

| Product capability                | Repository contribution                          | Integration depth                                    |
| --------------------------------- | ------------------------------------------------ | ---------------------------------------------------- |
| Equipment search and model detail | `ch-bas` camera/NVR data                         | Pinned data import, normalized catalogue, provenance |
| Quote line seeding                | `ch-bas` model data plus internal price book     | Data only; prices are never imported from upstream   |
| NVR/channel and storage checks    | `ch-bas` NVR fields, `netbox` device types later | Data + domain rules                                  |
| Network/site documentation        | NetBox patterns, device-type library data        | Phase 3, optional                                    |
| Coverage design                   | Coverage-planner UX references                   | No code dependency                                   |
| Handover asset register           | Snipe-IT patterns                                | Internal model; no code                              |
| Signing/acceptance                | DocuSeal patterns                                | Internal model; no code                              |
| Quote/PDF                         | PDF engine spike, font licences                  | Runtime library after spike                          |
| Future diagnostics                | `agsh/onvif`, `libosdp`                          | Phase 3, adapter, no MVP                             |
| Future access control             | OSDP/Leosac/Aporta references                    | Deferred, separate ADR                               |

**The repositories are inputs, not the architecture.** The job file, evidence model, bilingual content, stage gates, and
authorization model remain ours and are the product's defensible core.

---

## 11. Licence and provenance rules for engineering

1. Record the exact repository, commit/tag, licence file, and access date in the import manifest.
2. Keep a `THIRD_PARTY_NOTICES` file in the repository once code dependencies exist.
3. Separate **data licence** from **trademark rights**; a CC0 data dedication does not grant logo or endorsement rights.
4. Do not copy AGPL/ELv2/NC code, assets, or templates into the product.
5. Run dependency and licence scanning in CI; fail the build on an unapproved licence.
6. Pin data imports; never fetch a moving `main` branch in production.
7. Store raw upstream records; never overwrite them with normalized values.
8. Provide a correction/takedown path for manufacturers and users.
9. Re-verify every licence before public release and before any commercial launch.
10. If a licence is ambiguous, stop and ask; do not assume permissive use.

---

## 12. Open decisions

- Whether to use `ch-bas` as the initial catalogue source (OD-011) and under what attribution/takedown policy.
- Whether to include NVR/RTSP data in the first catalogue release or camera data only.
- Whether to import NetBox device types in Phase 3.
- Whether any future diagnostics integration is worth the credential/security cost.
- Whether access control remains a documentation-only expansion or becomes a hardware integration.

**Research status:** Repository facts verified on 2026-12-07; equipment release integrity re-verified on 2026-12-08.
Star counts, releases, and data counts are time-sensitive. Re-verify before import or release. No repository is approved
by this note.
