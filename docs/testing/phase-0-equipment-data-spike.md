# Phase 0 Spike: Equipment Data Import Quality

**Status:** Executed on x86_64 Linux on 2026-12-08. **Partial engineering evidence; not import approval.**  
**Related:** ADR-0010, OD-011, B-009, EQP-001..014,
[equipment research note](../research/2026-12-07-equipment-intelligence.md).  
**Purpose:** Measure the pinned `ch-bas/cctv-camera-database` v2.38.0 release against its own schema, check release
integrity and provenance, and establish which fields can feed calculations without guessing. This spike does not publish
a catalogue.

---

## 1. Environment

| Item                  | Value                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| Host                  | Arch Linux, x86_64 (`Linux 7.2.8-9-omarchy`); not the Oracle ARM64 pilot host                    |
| Python                | `3.14.8` (analysis only; not a project runtime dependency)                                       |
| JSON Schema validator | `jsonschema 4.26.0` in an isolated virtual environment                                           |
| Network               | GitHub release/raw downloads over HTTPS on 2026-12-08                                            |
| Data location         | `/tmp/opencode/cctv-db/` during the spike; not committed to the repository                       |
| Reproducer            | [`spikes/phase-0/equipment-data/analyze.py`](../../spikes/phase-0/equipment-data/analyze.py)     |
| Raw results           | [`spikes/phase-0/equipment-data/results.json`](../../spikes/phase-0/equipment-data/results.json) |

The analysis script does not download anything. It expects the release assets and pinned repository files in `release/`
and `repo/` directories (see §8).

---

## 2. Source and integrity

**Pinned source:** `ch-bas/cctv-camera-database`  
**Tag:** `v2.38.0`  
**Commit:** `41d32787190c409b3be7c9d5da59aaf0a3cf3908`  
**Commit date:** 2026-12-06T14:55:21+01:00  
**Release metadata generated:** 2026-12-06T13:55:47.995Z  
**Release schema version:** 1

### 2.1 Published release assets

| File                    |      Bytes | SHA-256                                                            | Check                                            |
| ----------------------- | ---------: | ------------------------------------------------------------------ | ------------------------------------------------ |
| `cameras.json`          | 74,757,812 | `9e3607d079e6efd9cb3437b064a789965056bda266f03dfefd500c5988190aab` | Matches GitHub asset digest and release metadata |
| `cameras.csv`           |  3,638,762 | `876b072929b75608f614bd1dff8532848412f23213015ae311b30477f97fefad` | Matches GitHub asset digest and release metadata |
| `nvrs.json`             |  8,310,892 | `c49af6f33936be199d71bb80136fefa3987b3ebcadc359b963432457c84e43fe` | Matches release metadata                         |
| `nvrs.csv`              |    847,785 | `24aa8311d035b0850b38b01fe9d514d1ba7b5cd937597dce4662c84e9aaf648e` | Matches release metadata                         |
| `release-metadata.json` |      1,016 | `3b48a315207ed65da09ee7eb6a0c87bd8d6250618c4fb8c59c446a774a30fa4d` | Enumerates member sizes and digests              |
| `cameras.zip`           |  5,569,488 | `be36e20e912823ec697f83bc2b79cb5658ee4cd889e442ef9a15027c7c6208c0` | Matches GitHub asset digest                      |

All four data-asset members match the sizes and SHA-256 values recorded in `release-metadata.json`; the metadata file
itself and the ZIP asset are hashed in the table above. The archive contains the four data assets plus
`release-metadata.json` itself.

### 2.2 Pinned repository files

| File                        |     Bytes | SHA-256                                                            |
| --------------------------- | --------: | ------------------------------------------------------------------ |
| `LICENSE`                   |       699 | `1a611d9e25eace18cc2eef7b577b08d24e6101f02f145b19be6d8478b4e71333` |
| `package.json`              |    1.4 KB | `da96e0fa4f193af7c01305a543cfa41be3ece74815438475dbff216b3fb2b843` |
| `COVERAGE.md`               |    2.6 KB | `21e3da5463d9e1cf18cda380b1c28a423943077b68f3544c927661d0d4e0ff30` |
| `README.md`                 |     26 KB | `459a9ae281fa255adb5485ecd77809276c6f534e4e5aeede12ed6fef91ac4c1a` |
| `schema/camera.schema.json` |     18 KB | `a97b3e19f8ae4a6651ff22c8d56dc5746569acce8ec76af1acae299640757629` |
| `schema/nvr.schema.json`    |    8.2 KB | `8a9c8879633eecd785e0aefa2ad75aa3109fb488903fd21a52bea0613d0354ef` |
| `data/nvrs.json`            | 8,433,580 | `7f2a16296801a131566cc2c596d3d1e8f7589c1d7f4be64fdc5b47fe19ba6764` |
| `data/rtsp-patterns.json`   |   648,721 | `ba0ad89d351abee33a182c15abc0ecab4a1a50feeb24d27a0ffeb5f14a69ce87` |

Licence status is unchanged from the research note: CC0-1.0 for specification data per `LICENSE` and `package.json`;
GitHub metadata reports `NOASSERTION`; manufacturer trademarks remain with their owners. Legal/trademark review is still
required.

---

## 3. Method

1. Download the pinned release assets and the pinned repository files over HTTPS.
2. Verify the GitHub asset digests and the release metadata checksums.
3. Validate every camera record against the published `schema/camera.schema.json` using JSON Schema Draft 2020-12 with
   format checking.
4. Repeat validation against an explicit **extended release schema** that adds only the three generated fields present
   in the release (`sensor_size_inch`, `substream_count`, `substream_max_resolution`). This measures the schema gap; it
   is not a proposed production schema.
5. Validate every recorder record against `schema/nvr.schema.json`.
6. Run strict, deliberately conservative parsers over free-text fields. The parsers answer only: “is this an explicit,
   unambiguous form we can promote?” They do not repair values.
7. Compare the release NVR file with the pinned raw `data/nvrs.json`.
8. Compare CSV IDs with the JSON set and compare upstream README/`COVERAGE.md` claims with measured counts.
9. Write all metrics to `results.json` and record the checks and verdict.

No upstream script was executed. JSON was parsed with Python’s standard library; the analyzer rendered no upstream
content.

---

## 4. Results

### 4.1 Counts and shape

| Measure                       |                                                           Result |
| ----------------------------- | ---------------------------------------------------------------: |
| Cameras                       |                                                           30,218 |
| Camera brands                 | 239 (239 after case-folding; no blank or whitespace-only brands) |
| Recorders (NVR/DVR/hybrid)    |                                                            4,544 |
| Recorder brands               |                                                               97 |
| CSV rows                      |                                                           30,218 |
| CSV columns                   |                                                               14 |
| CSV unique IDs                |                                                           30,218 |
| CSV ID set equals JSON ID set |                                                              Yes |

Camera types: bullet 9,703; dome 7,197; PTZ 5,508; turret 3,374; box 1,869; panoramic 817; fisheye 646; dual-lens 604;
doorbell 266; covert 173; floodlight 61. The 11 type values match the published enum.

Recorder kinds: NVR 3,296; hybrid 936; DVR 312.

Largest camera brands by record count: Hikvision 3,946; Dahua 2,711; ACTi 887; Hanwha 864; i-PRO 713; Intelbras 679;
Uniview 640; Sunell 629; Pelco 627; Axis 618.

### 4.2 Schema contract defect

The published camera schema sets `additionalProperties: false` at the root and does not define three fields that the
release itself generates:

| Generated field            | Records with a non-null value | Notes                                                                                     |
| -------------------------- | ----------------------------: | ----------------------------------------------------------------------------------------- |
| `sensor_size_inch`         |                        25,066 | Number (59 integers, 25,007 floats); range 0.1538–1.3333                                  |
| `substream_count`          |                        18,869 | Integer; range 0–5                                                                        |
| `substream_max_resolution` |                         6,300 | Key is present on all 18,869 `substream_count` records; null for 12,569, string for 6,300 |

The union of records with at least one non-null generated field is 26,234; there are no records where the key exists
only with a null value. That union is exactly the set rejected by the published schema's root `additionalProperties`.
The 6,300 count for `substream_max_resolution` in the spike results is therefore a non-null count, not a key-presence
count.

| Validation              | Invalid records | Errors |
| ----------------------- | --------------: | -----: |
| Published camera schema | 26,234 / 30,218 | 26,234 |
| Extended release schema |      0 / 30,218 |      0 |
| Published NVR schema    |       0 / 4,544 |      0 |

The **only** published-schema error category is root `additionalProperties`: the three generated fields are unexpected.
All other constraints pass, including required fields, ID pattern, type enum, and nested objects. An importer must
therefore use an explicit release contract or record a deliberate, tested validation exception; it must not silently
drop `additionalProperties` enforcement.

### 4.3 Identity, duplicates, and namespaces

| Check                                   | Result               |
| --------------------------------------- | -------------------- |
| Duplicate camera IDs                    | 0                    |
| Camera ID pattern violations            | 0                    |
| Duplicate recorder IDs                  | 0                    |
| Exact duplicate brand+model groups      | 1 group, 1 extra row |
| Normalized duplicate brand+model groups | 1 group, 1 extra row |
| Camera/recorder ID collisions           | 2                    |
| Recorder-like camera records            | 10                   |
| Recorder brand+model duplicates         | 0                    |

The duplicate camera group is `rvi-2ncd2089-3-6-14` and `rvi-2ncd2089-3-6-14-1` (brand `RVi`, model
`RVi-2NCD2089 (3.6-14)`). The records differ in aliases, audio, features, SoC, status, substream fields, and other
values. They must go to a conflict queue; do not auto-merge.

The two camera/recorder ID collisions are `escam-pvr601` and `escam-pvr602`. Camera and recorder tables therefore
require namespaced identifiers (for example `camera:<source-id>` and `recorder:<source-id>`) or separate key spaces; a
single shared `source_key` uniqueness constraint would reject valid records.

The 10 recorder-like camera records are 7 ESCAM PVR models (`PVR001`, `PVR002`, `PVR008`, `PVR601`, `PVR602`, `PVR604`,
`PVR608`) and 3 Avtron `AM-SF…-PVR1` fisheye models. Several ESCAM source pages return the model name in the page title;
two returned a generic site title during the spot check. The camera/recorder classification remains a curator review
item, not an automatic correction.

### 4.4 Provenance

| Check                          |                   Result |
| ------------------------------ | -----------------------: |
| Cameras with empty `sources`   |                       24 |
| Invalid source URLs            |                        0 |
| Invalid `last_verified` values |                        0 |
| Future `last_verified` values  |                        0 |
| `last_verified` range          | 2026-06-30 to 2026-12-06 |
| Unique source domains          |                      603 |
| Recorders with empty `sources` |                        0 |
| Recorder `last_verified` range | 2026-11-01 to 2026-11-28 |

The 24 source-empty cameras are 4 Bosch, 3 Cohu, 16 EverFocus, and 1 HOLOWITS record. They must be quarantined from
publication until a source is added; they are not deleted.

### 4.5 Free-text quality

The strict profile below treats only the named unambiguous forms as calculation-ready. Everything else stays raw, is
displayed as source text, and cannot feed coverage, sizing, or quote calculations.

#### Field of view

Filled: 23,006 / 30,218 (76.13%).

| Category                                                     |                       Records |
| ------------------------------------------------------------ | ----------------------------: |
| Explicit single horizontal value                             |                         9,484 |
| Explicit horizontal range                                    |                         3,214 |
| Explicit single or range total                               | **12,698 (55.19% of filled)** |
| Multiple explicit horizontal segments (multi-sensor/channel) |                         1,759 |
| Bare single number                                           |                         3,379 |
| Bare range (for example “90 (wide) to 32 (tele)”)            |                         2,879 |
| Ambiguous                                                    |                         1,720 |
| Diagonal-only                                                |                           367 |
| Pan/tilt-only                                                |                           194 |
| No number                                                    |                            10 |

Only the 12,698 explicit horizontal values pass the strict FOV profile.

#### Operating temperature

Filled: 25,921.

| Category                                     |    Records |
| -------------------------------------------- | ---------: |
| Pure numeric range                           |     25,196 |
| Qualified/multi/non-standard                 |        724 |
| Reversed range                               |          1 |
| Clean plausible range                        | **25,174** |
| Parsed range outside the plausibility screen |         22 |

The 22 flagged values are semantic flags, not confirmed errors. Examples include `-40 to 550` (Axis Q2901-E),
`0 to 355`/`0 to 360` values that look like pan ranges, `-90 to 90`, and `1 to 150`. They require curator review before
use.

#### Dimensions

Filled: 24,051.

| Category                |                       Records |
| ----------------------- | ----------------------------: |
| Clean 3-axis mm         |                         9,784 |
| Diameter + second axis  |                         7,376 |
| Axis-labelled 3-axis    |                           275 |
| Strict total            | **17,435 (72.49% of filled)** |
| Ambiguous 2-axis        |                         2,601 |
| Multiple variants       |                           300 |
| Imperial or mixed units |                           170 |
| Single diameter         |                             6 |
| Other                   |                         3,539 |

Twenty-nine dimension strings contain literal `?` characters (mostly Alibi records such as `112 ? x 81 H mm`). These are
corruption markers and must never be parsed as measurements.

#### Lens

Filled: 26,605.

| Category                |                       Records |
| ----------------------- | ----------------------------: |
| Single focal length     |                        11,797 |
| Focal range             |                        11,236 |
| Strict total            | **23,033 (86.57% of filled)** |
| Multi-lens/channel text |                         3,194 |
| Unparsed                |                           268 |
| No numeric value        |                           110 |

Varifocal flag conflicts: 162 records parse as a single focal length but set `varifocal: true`; 75 parse as a range but
set `varifocal: false`. The flag is missing for 1,732 single values and 256 ranges. Derive varifocal from the parsed
value only after review; do not trust the flag alone.

#### IP and IK ratings

| Field | Category                                                          | Records |
| ----- | ----------------------------------------------------------------- | ------: |
| IP    | Single valid (`IP[0-6][0-9]`)                                     |  23,790 |
| IP    | Multiple valid values (`IP66/IP67`)                               |     605 |
| IP    | Conditional/non-standard (for example `IPX3`, `IP66 (-S models)`) |     261 |
| IP    | Absent                                                            |   5,562 |
| IK    | Valid `IK00`–`IK11`                                               |  10,281 |
| IK    | Absent                                                            |  19,937 |
| IK    | Invalid                                                           |       0 |

Only the 23,790 single valid IP values pass the strict calculation profile.

#### Weight and resolution

| Field                                                   | Result                                                        |
| ------------------------------------------------------- | ------------------------------------------------------------- |
| Weight present                                          | 23,929                                                        |
| Weight non-numeric                                      | 0                                                             |
| Weight range                                            | 12.2 g to 100,000 g                                           |
| Weight over 50 kg                                       | 45 (heavy PTZ/thermal units; context review, not auto-reject) |
| Megapixels present                                      | 30,218                                                        |
| Width + height present                                  | 27,453                                                        |
| Resolution label present                                | 28,371                                                        |
| Megapixels vs width×height mismatch (>10% and >0.15 MP) | 682                                                           |
| Megapixels over 200                                     | 1 (Dallmeier Panomera S8 304 MP aggregate)                    |

The 682 mismatches and the 304 MP aggregate are display/review flags, not confirmed data errors. They must not be
silently “corrected”.

### 4.6 NVR release versus raw repository

| Check                             | Result                       |
| --------------------------------- | ---------------------------- |
| Release NVR IDs equal raw NVR IDs | Yes                          |
| Common-key value differences      | 0                            |
| Raw-only key                      | `added` on all 4,544 records |
| Raw `added` range                 | 2026-11-06 to 2026-11-28     |

The release drops the raw `added` field for every recorder. If the import needs the upstream addition date, it must read
the pinned raw file or derive provenance another way; the release alone cannot supply it. The release `last_verified`
dates remain available.

The NVR schema passes all 4,544 records. The required `channels` field is present but empty for 208 records; display
capacity as unknown for those, never as zero.

### 4.7 Upstream claim drift

| Source                                            | Cameras | Brands | Date                    |
| ------------------------------------------------- | ------: | -----: | ----------------------- |
| Release `release-metadata.json` and measured JSON |  30,218 |    239 | 2026-12-06              |
| Repository `README.md`                            |  30,218 |    239 | Current                 |
| Repository `COVERAGE.md`                          |  24,975 |    217 | Last updated 2026-09-25 |

`COVERAGE.md` is stale by 5,243 cameras and 22 brands relative to this release. The product must publish its own
computed counts; it must not copy either upstream figure without a date and source.

### 4.8 Credential-bearing narrative fields

A targeted scan of the release strings found credential-related text in fields that are not suitable for direct
publication:

| Entity          | Field             | Records with a match | Finding                                                                                                               |
| --------------- | ----------------- | -------------------: | --------------------------------------------------------------------------------------------------------------------- |
| Camera          | `configs`         |                  372 | RTSP templates with `{user}:{pass}` placeholders, setup notes, and a small number of literal default-credential pairs |
| Camera          | `features`        |                   29 | Mostly claims such as “No default passwords”; still requires a credential scan before display                         |
| Camera          | `release_notes`   |                   11 | Narrative context, including default-login hints on some records                                                      |
| Camera          | `community_notes` |                    2 | User-supplied setup text, including an RTSP URL with a password placeholder                                           |
| Recorder        | `features`        |                    3 | Credential-related feature claims                                                                                     |
| Camera/recorder | `sources`         |                    0 | No URL contains userinfo; a path-based scan can produce false positives such as `/user/datasheets/`                   |

The targeted scan matched 402 camera records and 3 recorder records across those fields; one record may match more than
one field. The exact default-credential values are deliberately not reproduced in this document. They remain in the
private raw data only. The release also contains 23,637 camera records with a non-null `configs` object and 36,631
RTSP/config URL strings; `configs` is therefore a reference-only field, not a public catalogue field.

This is a source-content finding, not a breach: no data has been published, and no credential was used. It requires the
public-field allow-list and credential scan defined in the
[equipment import contract](../04-engineering/equipment-import-contract-v2.38.0.md).

---

## 5. Import implications

These are engineering safeguards, not an approved import design.

1. **Release-specific schema contract.** Use an explicit v2.38.0 contract that declares the three generated fields, or
   record a tested validation exception. Do not weaken `additionalProperties` globally.
2. **Namespaced IDs.** Keep camera and recorder keys in separate spaces. The two ESCAM collisions prove a single
   namespace is unsafe.
3. **Quarantine, do not discard.** The 24 source-empty cameras, the duplicate RVi pair, the 10 recorder-like records,
   the 22 implausible temperatures, and the 29 `?` dimension strings go to review queues with the raw value preserved.
4. **Strict calculation allow-list.** Only explicit single/range FOV (12,698), strict dimensions (17,435), strict lens
   (23,033), and single valid IP ratings (23,790) may feed calculations, after any required curator review. Everything
   else is display-only with an “unparsed/ambiguous” label.
5. **Do not infer from flags.** Varifocal conflicts and missing flags mean the parsed focal value is the primary signal;
   the boolean needs review.
6. **Do not auto-correct resolution or weight.** Show source values and flag mismatches/outliers.
7. **Preserve release provenance.** Record the asset digest, commit, release metadata, import time, parser version, and
   quarantine counts per run.
8. **Use JSON, not CSV, for import.** The CSV is a 14-column projection and does not carry the full record or
   provenance.
9. **Publish our own counts and field coverage.** Upstream README/COVERAGE agreement is not evidence of completeness.
10. **Keep the import unapproved until OD-011/B-009 close.** CC0 data does not grant trademark rights, and the GitHub
    licence metadata still reports `NOASSERTION`.
11. **Do not publish `configs` or narrative fields.** The targeted scan found default-credential text in `configs`,
    `community_notes`, and `release_notes`. Use the positive public-field allow-list and credential scan in the
    [import contract](../04-engineering/equipment-import-contract-v2.38.0.md); never render raw upstream HTML.

---

## 6. Decision status

- **ADR-0010 remains Proposed.**
- **OD-011 and B-009 remain open.**
- **Import is not approved; no catalogue data has been published.**
- This spike proves release integrity, the schema gap, and a conservative field profile. It does not prove legal
  clearance, source accuracy, compatibility, or production readiness.
- The next engineering step is a dry-run importer against this frozen profile and the
  [v2.38.0 import contract](../04-engineering/equipment-import-contract-v2.38.0.md), with the synthetic fixtures in
  `spikes/phase-0/equipment-data/fixtures.json`. The next governance step is owner/legal review of the source,
  attribution/takedown policy, and whether NVR/RTSP data ships in the first catalogue release.

---

## 7. Limitations

1. Executed on x86_64 only; ARM64 timing and memory were not measured.
2. No importer, staging database, API, search index, or UI exists yet.
3. No source page was re-fetched to verify a specification; only URL syntax and date syntax were checked.
4. Parsers are conservative by design. They may reject values a curator could interpret; they do not attempt full
   coverage.
5. The extended schema used for measurement is not a proposed production schema.
6. Counts and defects are pinned to v2.38.0 and will change upstream.
7. No legal/trademark review, takedown process, or written CC0 confirmation exists.
8. No Amharic copy or PDF integration was exercised in this spike.
9. The raw repository `cameras.json` is 75,573,698 bytes versus 74,757,812 bytes for the release asset; the release
   asset is canonical for import.
10. Download/network behavior was not benchmarked; only the resulting file digests are evidence.
11. RTSP pattern content (`data/rtsp-patterns.json`) was downloaded and hashed but not analyzed for template correctness
    or coverage.
12. Raw `data/model-enrichment.json` was not downloaded or analyzed; it is not part of the release asset set.
13. The credential scan in §4.8 is targeted and pattern-based, not an exhaustive secret scan. It does not prove that
    every credential-like string was found; the importer must run a broader scan before any publication.

---

## 8. Reproduction

```bash
# Release assets (canonical)
curl -fL -o release/cameras.json \
  https://github.com/ch-bas/cctv-camera-database/releases/download/v2.38.0/cameras.json
curl -fL -o release/cameras.csv \
  https://github.com/ch-bas/cctv-camera-database/releases/download/v2.38.0/cameras.csv
curl -fL -o release/cameras.zip \
  https://github.com/ch-bas/cctv-camera-database/releases/download/v2.38.0/cameras.zip
unzip -o release/cameras.zip -d release

# Pinned repository files
base=https://raw.githubusercontent.com/ch-bas/cctv-camera-database/41d32787190c409b3be7c9d5da59aaf0a3cf3908
mkdir -p repo/schema repo/data
for f in LICENSE package.json COVERAGE.md README.md \
  schema/camera.schema.json schema/nvr.schema.json \
  data/nvrs.json data/rtsp-patterns.json; do
  curl -fsSL -o "repo/$f" "$base/$f"
done

# Analysis
python3 -m venv .venv
.venv/bin/pip install jsonschema==4.26.0
.venv/bin/python spikes/phase-0/equipment-data/analyze.py \
  --release-dir release --repo-dir repo \
  --output spikes/phase-0/equipment-data/results.json
```

The script downloads nothing; it fails visibly if an expected file is missing. `results.json` records every checksum,
count, category, and check used above.

---

## 9. Evidence files

| Path                                                                                             | Purpose                                            |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| [`spikes/phase-0/equipment-data/analyze.py`](../../spikes/phase-0/equipment-data/analyze.py)     | Reproducible strict analysis and schema validation |
| [`spikes/phase-0/equipment-data/results.json`](../../spikes/phase-0/equipment-data/results.json) | Full measured results, checks, and verdict         |

**Verdict:** checksum and count integrity **pass**; extended-schema integrity **pass**; unique IDs **pass**; provenance
completeness **fail** (24 cameras without sources); **import not approved**.
