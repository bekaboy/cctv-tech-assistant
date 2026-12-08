#!/usr/bin/env python3
"""Analyze the pinned ch-bas/cctv-camera-database v2.38.0 release.

This script does not download anything. It expects the release assets and the
pinned repository files in two directories:

    release/   cameras.json, cameras.csv, nvrs.json, nvrs.csv,
               release-metadata.json, cameras.zip (optional)
    repo/      LICENSE, package.json, COVERAGE.md, README.md,
               schema/camera.schema.json, schema/nvr.schema.json,
               data/nvrs.json, data/rtsp-patterns.json

Run from the spike directory or pass --release-dir/--repo-dir. Full JSON Schema
validation requires jsonschema; without it the script still reports structural
counts and marks schema validation unavailable.

The parsers below are deliberately strict. They answer "what can we promote
without guessing?" They do not attempt to repair every free-text variant.
"""

from __future__ import annotations

import argparse
import collections
import csv
import datetime as dt
import hashlib
import json
import re
import sys
from pathlib import Path

NUM = r"\d+(?:\.\d+)?"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def read_json(path: Path):
    with path.open(encoding="utf-8") as fh:
        return json.load(fh)


def pct(n: int, d: int) -> float:
    return round((n / d * 100.0), 2) if d else 0.0


def filled(value) -> bool:
    return value is not None and value != "" and value != [] and value != {}


def norm_text(value: str) -> str:
    import unicodedata

    text = unicodedata.normalize("NFKC", str(value)).casefold().strip()
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"[\s\-_/]+", "-", text)
    return text


# ---------------------------------------------------------------------------
# Free-text parsers: strict categories, not repairs.
# ---------------------------------------------------------------------------


def fov_segments(value: str) -> list[tuple[str, str, str | None]]:
    """Return explicit horizontal-FOV segments found in a string."""
    s = (
        value.lower()
        .replace("°", " deg ")
        .replace("−", "-")
        .replace("–", "-")
        .replace("—", "-")
    )
    s = re.sub(r"\s+", " ", s)
    segments: list[tuple[str, str, str | None]] = []
    used: list[tuple[int, int]] = []

    range_re = re.compile(
        rf"({NUM})\s*(?:deg(?:rees)?)?\s*(?:to|~|-)\s*({NUM})"
        rf"\s*(?:deg(?:rees)?)?\s*(?:horizontal|horiz)\b"
    )
    for m in range_re.finditer(s):
        segments.append(("range", m.group(1), m.group(2)))
        used.append(m.span())

    single_patterns = [
        rf"(?<![\d.-])({NUM})\s*(?:deg(?:rees)?)?\s*(?:horizontal|horiz)\b",
        rf"horizontal\s*[:\-]?\s*({NUM})(?:\s*(?:deg(?:rees)?))?",
        rf"(?<![\d.])({NUM})\s*(?:deg(?:rees)?)?\s*h\b",
        rf"\bh\s*[:\-=]?\s*({NUM})",
        rf"(?<![\d.])({NUM})\s*\(\s*h\s*\)",
    ]
    for pattern in single_patterns:
        for m in re.finditer(pattern, s):
            if any(start <= m.start(1) < end for start, end in used):
                continue
            segments.append(("single", m.group(1), None))
            used.append(m.span(1))
    return segments


def fov_category(value: str) -> str:
    s = (
        value.lower()
        .replace("°", " deg ")
        .replace("−", "-")
        .replace("–", "-")
        .replace("—", "-")
    )
    s = re.sub(r"\s+", " ", s)
    segments = fov_segments(value)
    if len(segments) == 1:
        return "explicit_range" if segments[0][0] == "range" else "explicit_single"
    if len(segments) > 1:
        return "explicit_multi"

    numbers = re.findall(NUM, s)
    if not numbers:
        return "no_number"
    if (
        re.search(r"\bpan\b", s)
        and re.search(r"\btilt\b", s)
        and not re.search(r"field|view|fov", s)
    ):
        return "pan_tilt_only"
    if re.search(r"diagonal", s):
        return "diagonal_only"
    if len(numbers) == 1:
        return "bare_single"
    if len(numbers) == 2 and re.search(r"\bto\b|wide|tele|[-~]", s):
        return "bare_range"
    return "ambiguous"


def fov_strict(value: str | None) -> bool:
    return bool(value) and fov_category(value) in {"explicit_single", "explicit_range"}


def temp_category(value: str) -> tuple[str, float | None, float | None]:
    s = (
        value.strip()
        .lower()
        .replace("−", "-")
        .replace("–", "-")
        .replace("—", "-")
    )
    s = re.sub(r"\s+", " ", s)
    s = re.sub(r"\b(operating|operation|ambient|temperature|temp)\b", "", s)
    s = re.sub(r"(°\s*c|deg(?:rees)?\s*c|℃)", "", s)
    m = re.fullmatch(
        rf"\s*([-+]?\s*{NUM})\s*(?:to|~|\.\.\.|…)\s*([-+]?\s*{NUM})"
        rf"\s*(?:non-condensing|noncondensing)?\s*",
        s,
    )
    if not m:
        m = re.fullmatch(
            rf"\s*([-+]?\s*{NUM})\s*-\s*([-+]?\s*{NUM})"
            rf"\s*(?:non-condensing|noncondensing)?\s*",
            s,
        )
    if not m:
        return "qualified_or_multi", None, None
    low = float(m.group(1).replace(" ", ""))
    high = float(m.group(2).replace(" ", ""))
    if low > high:
        return "reversed", low, high
    return "range", low, high


def dims_category(value: str) -> str:
    s = (
        value.strip()
        .lower()
        .replace("×", "x")
        .replace("*", "x")
        .replace("−", "-")
        .replace("–", "-")
        .replace("φ", "ø")
        .replace("Φ", "ø")
        .replace("⌀", "ø")
    )
    s = re.sub(r"\s+", " ", s)
    if re.search(r"\b(cm|in|inch|inches|ft|feet)\b|[”“″\"]", s):
        return "imperial_or_mixed"
    if ";" in s or "/" in s or re.search(r"\bwith\b|\bwithout\b|\bw/o\b", s):
        return "multiple_variants"

    if re.fullmatch(rf"\s*({NUM})\s*x\s*({NUM})\s*x\s*({NUM})\s*(?:mm)?\s*", s):
        return "clean_3axis_mm"
    if re.fullmatch(
        rf"\s*({NUM})\s*[lwhd]\s*x\s*({NUM})\s*[lwhd]\s*x\s*({NUM})\s*[lwhd]\s*(?:mm)?\s*",
        s,
    ):
        return "axis_labeled_3axis_mm"
    if re.fullmatch(
        rf"\s*({NUM})\s*x\s*({NUM})\s*x\s*({NUM})\s*\(\s*[wldh]\s*x\s*[wldh]\s*x\s*[wldh]\s*\)\s*(?:mm)?\s*",
        s,
    ):
        return "axis_labeled_3axis_mm"

    if re.fullmatch(rf"\s*(?:ø|dia\.?|diameter)\s*({NUM})\s*x\s*({NUM})\s*(?:mm)?\s*", s):
        return "diameter_axis_mm"
    if re.fullmatch(
        rf"\s*({NUM})\s*(?:\(?\s*(?:dia\.?|diameter)\s*\)?)\s*x\s*({NUM})\s*(?:mm)?\s*", s
    ):
        return "diameter_axis_mm"
    if re.fullmatch(
        rf"\s*({NUM})\s*x\s*({NUM})\s*\(\s*(?:dia\.?|diameter)\s*x\s*(?:h|height|l|length)\s*\)\s*(?:mm)?\s*",
        s,
    ):
        return "diameter_axis_mm"
    if re.fullmatch(
        rf"\s*({NUM})\s*x\s*({NUM})\s*\(\s*d(?:ia)?\s*x\s*(?:h|height|l|length)\s*\)\s*(?:mm)?\s*",
        s,
    ):
        return "diameter_axis_mm"

    if re.fullmatch(rf"\s*({NUM})\s*x\s*({NUM})\s*(?:mm)?\s*", s):
        return "ambiguous_2axis"
    if re.fullmatch(rf"\s*ø\s*({NUM})\s*(?:mm)?\s*", s):
        return "single_diameter"
    if re.fullmatch(rf"\s*({NUM})\s*(?:mm)?\s*", s):
        return "single_dimension"
    return "other"


def lens_category(value: str) -> str:
    s = (
        value.strip()
        .lower()
        .replace("×", "x")
        .replace("−", "-")
        .replace("–", "-")
        .replace("—", "-")
        .replace("~", "-")
    )
    s = re.sub(r"\s+", " ", s)
    without_notes = re.sub(r"\([^)]*\)", "", s)
    if re.search(r"[/+;,]|\bor\b", without_notes):
        return "multi_or_channel"
    candidate = re.sub(r"\b(fixed|varifocal|zoom|motorized)\b", "", without_notes).strip()
    if re.fullmatch(rf"({NUM})\s*(?:mm)?", candidate):
        return "single"
    if re.fullmatch(
        rf"({NUM})\s*(?:mm)?\s*(?:-|to)\s*({NUM})\s*(?:mm)?", candidate
    ):
        return "range"
    if not re.search(NUM, candidate):
        return "no_numeric"
    return "unparsed"


def lens_strict(value: str | None) -> bool:
    return bool(value) and lens_category(value) in {"single", "range"}


def ip_category(value: str) -> str:
    s = value.strip().upper().replace(" ", "")
    if re.fullmatch(r"IP[0-6][0-9]", s):
        return "single_valid"
    if re.fullmatch(r"IP[0-6][0-9](?:/IP[0-6][0-9])+", s):
        return "multi_valid"
    return "conditional_or_nonstandard"


def ip_strict(value: str | None) -> bool:
    return bool(value) and ip_category(value) == "single_valid"


def ik_category(value: str) -> str:
    s = value.strip().upper().replace(" ", "")
    return "valid" if s in {f"IK{i:02d}" for i in range(12)} else "invalid"


# ---------------------------------------------------------------------------
# Targeted credential scan (pattern-based; values are never recorded)
# ---------------------------------------------------------------------------

CREDENTIAL_PATTERNS = [
    re.compile(r"[a-zA-Z][a-zA-Z0-9+.-]*://[^\s/@{}]+:[^\s/@{}]+@"),
    re.compile(r"(?i)\b(?:password|passwd|pwd)\s*[=:]"),
    re.compile(r"(?i)\bdefault\s+(?:user|password|credential|login)"),
    re.compile(r"(?i)\b(?:admin|root|guest)\s*/\s*[A-Za-z0-9!@#$%^&*._-]{3,}\b"),
]


def iter_strings(value):
    if isinstance(value, dict):
        for child in value.values():
            yield from iter_strings(child)
    elif isinstance(value, list):
        for child in value:
            yield from iter_strings(child)
    elif isinstance(value, str):
        yield value


def credential_scan(records):
    field_counts: collections.Counter = collections.Counter()
    matched_ids: set[str] = set()
    for record in records:
        for top_key, value in record.items():
            if top_key == "sources":
                continue
            if any(
                pattern.search(text)
                for text in iter_strings(value)
                for pattern in CREDENTIAL_PATTERNS
            ):
                field_counts[top_key] += 1
                matched_ids.add(record["id"])
    return {
        "records_with_match": len(matched_ids),
        "fields": dict(field_counts),
    }


# ---------------------------------------------------------------------------
# Schema validation
# ---------------------------------------------------------------------------


def validate_records(records, schema):
    try:
        from jsonschema import Draft202012Validator, FormatChecker
    except ImportError:
        return {
            "available": False,
            "invalid_records": None,
            "error_categories": {},
            "note": "jsonschema is not installed; run in a venv to enable full validation",
        }

    Draft202012Validator.check_schema(schema)
    validator = Draft202012Validator(schema, format_checker=FormatChecker())
    invalid = set()
    errors: collections.Counter = collections.Counter()
    samples: dict[tuple[str, str], tuple[str, str]] = {}
    for index, record in enumerate(records):
        for error in validator.iter_errors(record):
            invalid.add(index)
            path = "/".join(str(part) for part in error.absolute_path) or "(root)"
            key = (path, error.validator)
            errors[key] += 1
            if key not in samples:
                samples[key] = (
                    str(record.get("id")),
                    error.message[:220],
                )
    return {
        "available": True,
        "invalid_records": len(invalid),
        "error_count": sum(errors.values()),
        "error_categories": [
            {"path": path, "validator": validator, "count": count, "sample": samples[(path, validator)]}
            for (path, validator), count in errors.most_common(20)
        ],
    }


def extended_camera_schema(schema):
    extended = json.loads(json.dumps(schema))
    for key in ("sensor_size_inch", "substream_count", "substream_max_resolution"):
        extended["properties"][key] = {}
    return extended


# ---------------------------------------------------------------------------
# Main analysis
# ---------------------------------------------------------------------------


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--release-dir", default="release")
    parser.add_argument("--repo-dir", default="repo")
    parser.add_argument("--output", default="results.json")
    args = parser.parse_args()

    release_dir = Path(args.release_dir)
    repo_dir = Path(args.repo_dir)

    cameras_path = release_dir / "cameras.json"
    cameras_csv_path = release_dir / "cameras.csv"
    nvrs_path = release_dir / "nvrs.json"
    release_meta_path = release_dir / "release-metadata.json"
    schema_path = repo_dir / "schema" / "camera.schema.json"
    nvr_schema_path = repo_dir / "schema" / "nvr.schema.json"

    cameras = read_json(cameras_path)
    nvrs = read_json(nvrs_path)
    release_meta = read_json(release_meta_path)
    camera_schema = read_json(schema_path)
    nvr_schema = read_json(nvr_schema_path)
    raw_nvrs = read_json(repo_dir / "data" / "nvrs.json")

    # -----------------------------------------------------------------------
    # Source files and checksums
    # -----------------------------------------------------------------------
    release_files = []
    for name in ("cameras.json", "cameras.csv", "nvrs.json", "nvrs.csv", "release-metadata.json", "cameras.zip"):
        path = release_dir / name
        if path.exists():
            release_files.append(
                {"file": name, "bytes": path.stat().st_size, "sha256": sha256_file(path)}
            )

    repo_files = []
    for rel in (
        "LICENSE",
        "package.json",
        "COVERAGE.md",
        "README.md",
        "schema/camera.schema.json",
        "schema/nvr.schema.json",
        "data/nvrs.json",
        "data/rtsp-patterns.json",
    ):
        path = repo_dir / rel
        if path.exists():
            repo_files.append(
                {"file": rel, "bytes": path.stat().st_size, "sha256": sha256_file(path)}
            )

    # Digests published on the GitHub release page, independent of the
    # release-metadata.json file inside the ZIP.
    expected_assets = {
        "cameras.json": "9e3607d079e6efd9cb3437b064a789965056bda266f03dfefd500c5988190aab",
        "cameras.csv": "876b072929b75608f614bd1dff8532848412f23213015ae311b30477f97fefad",
        "cameras.zip": "be36e20e912823ec697f83bc2b79cb5658ee4cd889e442ef9a15027c7c6208c0",
    }
    asset_checks = []
    for name, expected_hash in expected_assets.items():
        path = release_dir / name
        if not path.exists():
            asset_checks.append({"file": name, "present": False, "matches": None})
            continue
        asset_checks.append(
            {
                "file": name,
                "present": True,
                "bytes": path.stat().st_size,
                "sha256": sha256_file(path),
                "matches": sha256_file(path) == expected_hash,
            }
        )

    expected_members = {item["name"]: item for item in release_meta.get("files", [])}
    member_checks = []
    for name, expected in expected_members.items():
        path = release_dir / name
        if not path.exists():
            member_checks.append({"file": name, "present": False, "matches": None})
            continue
        actual_hash = sha256_file(path)
        member_checks.append(
            {
                "file": name,
                "present": True,
                "bytes_match": path.stat().st_size == expected["bytes"],
                "sha256_match": actual_hash == expected["sha256"],
            }
        )

    # -----------------------------------------------------------------------
    # Cameras: identity, brands, types
    # -----------------------------------------------------------------------
    ids = collections.Counter(c["id"] for c in cameras)
    duplicate_ids = {key: count for key, count in ids.items() if count > 1}
    id_pattern = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
    invalid_id_pattern = [c["id"] for c in cameras if not id_pattern.match(c["id"])]
    brand_counts = collections.Counter(c.get("brand", "") for c in cameras)
    type_counts = collections.Counter(c.get("type", "") for c in cameras)

    key_union: collections.Counter = collections.Counter()
    for camera in cameras:
        key_union.update(camera.keys())
    schema_properties = set(camera_schema.get("properties", {}))
    extra_keys = sorted(set(key_union) - schema_properties)
    missing_schema_properties = sorted(schema_properties - set(key_union))

    # -----------------------------------------------------------------------
    # Schema validation: published vs extended release schema
    # -----------------------------------------------------------------------
    published_validation = validate_records(cameras, camera_schema)
    extended_validation = validate_records(cameras, extended_camera_schema(camera_schema))
    nvr_validation = validate_records(nvrs, nvr_schema)

    generated_field_counts = {
        key: sum(1 for c in cameras if c.get(key) is not None)
        for key in ("sensor_size_inch", "substream_count", "substream_max_resolution")
    }
    with_generated = sum(
        1
        for c in cameras
        if any(c.get(key) is not None for key in generated_field_counts)
    )
    nvr_extra_vs_schema = sorted(
        set().union(*(n.keys() for n in nvrs)) - set(nvr_schema.get("properties", {}))
    )

    # -----------------------------------------------------------------------
    # Fill rates and composite readiness
    # -----------------------------------------------------------------------
    fill = {}
    for key in sorted(key_union):
        present = sum(1 for c in cameras if key in c)
        non_empty = sum(1 for c in cameras if filled(c.get(key)))
        fill[key] = {
            "present": present,
            "filled": non_empty,
            "present_pct": pct(present, len(cameras)),
            "filled_pct": pct(non_empty, len(cameras)),
        }

    def core_plus_provenance(camera) -> bool:
        return all(
            [
                camera.get("id"),
                camera.get("brand"),
                camera.get("model"),
                camera.get("type"),
                (camera.get("resolution") or {}).get("megapixels") is not None,
                filled(camera.get("sources")),
                camera.get("last_verified"),
            ]
        )

    def technical_fields_present(camera) -> bool:
        return all(
            [
                filled((camera.get("lens") or {}).get("focal_length_mm")),
                filled(camera.get("field_of_view_deg")),
                filled(camera.get("ip_rating")),
            ]
        )

    def strict_ready(camera) -> bool:
        return (
            core_plus_provenance(camera)
            and lens_strict((camera.get("lens") or {}).get("focal_length_mm"))
            and fov_strict(camera.get("field_of_view_deg"))
            and ip_strict(camera.get("ip_rating"))
        )

    composite = {
        "core_plus_provenance": sum(1 for c in cameras if core_plus_provenance(c)),
        "core_plus_provenance_pct": pct(
            sum(1 for c in cameras if core_plus_provenance(c)), len(cameras)
        ),
        "technical_fields_present": sum(
            1 for c in cameras if core_plus_provenance(c) and technical_fields_present(c)
        ),
        "technical_fields_present_pct": pct(
            sum(1 for c in cameras if core_plus_provenance(c) and technical_fields_present(c)),
            len(cameras),
        ),
        "strict_ready": sum(1 for c in cameras if strict_ready(c)),
        "strict_ready_pct": pct(sum(1 for c in cameras if strict_ready(c)), len(cameras)),
    }

    # -----------------------------------------------------------------------
    # Provenance
    # -----------------------------------------------------------------------
    empty_sources = [c["id"] for c in cameras if not filled(c.get("sources"))]
    invalid_urls = []
    bad_dates = []
    future_dates = []
    domains: collections.Counter = collections.Counter()
    verified_dates = []
    today = dt.date.today()
    for camera in cameras:
        for url in camera.get("sources") or []:
            if not isinstance(url, str) or not re.match(r"^https?://[^\s]+$", url):
                invalid_urls.append([camera["id"], url])
            else:
                match = re.match(r"^https?://([^/]+)", url)
                if match:
                    domains[match.group(1).lower().removeprefix("www.")] += 1
        date_value = camera.get("last_verified")
        if not isinstance(date_value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date_value):
            bad_dates.append([camera["id"], date_value])
            continue
        try:
            parsed = dt.date.fromisoformat(date_value)
        except ValueError:
            bad_dates.append([camera["id"], date_value])
            continue
        verified_dates.append(parsed)
        if parsed > today:
            future_dates.append([camera["id"], date_value])

    provenance = {
        "cameras_without_sources": len(empty_sources),
        "cameras_without_sources_ids": empty_sources,
        "invalid_source_urls": len(invalid_urls),
        "invalid_source_url_examples": invalid_urls[:10],
        "invalid_last_verified": len(bad_dates),
        "future_last_verified": len(future_dates),
        "last_verified_min": min(verified_dates).isoformat() if verified_dates else None,
        "last_verified_max": max(verified_dates).isoformat() if verified_dates else None,
        "unique_source_domains": len(domains),
        "top_source_domains": domains.most_common(12),
    }

    # -----------------------------------------------------------------------
    # Duplicates, conflicts, namespace collisions
    # -----------------------------------------------------------------------
    def duplicate_groups(key_fn):
        groups: dict[tuple, list[dict]] = collections.defaultdict(list)
        for camera in cameras:
            groups[key_fn(camera)].append(camera)
        return [
            records
            for records in groups.values()
            if len(records) > 1
        ]

    exact_duplicate_groups = duplicate_groups(
        lambda c: (c.get("brand", "").strip(), c.get("model", "").strip())
    )
    normalized_duplicate_groups = duplicate_groups(
        lambda c: (norm_text(c.get("brand", "")), norm_text(c.get("model", "")))
    )

    duplicate_details = []
    for group in normalized_duplicate_groups:
        first = group[0]
        field_names = sorted(set().union(*(g.keys() for g in group)))
        differing = [name for name in field_names if len({json.dumps(g.get(name), sort_keys=True, ensure_ascii=False) for g in group}) > 1]
        duplicate_details.append(
            {
                "ids": [g["id"] for g in group],
                "brand": first.get("brand"),
                "model": first.get("model"),
                "differing_fields": differing,
            }
        )

    recorder_pattern = re.compile(r"(nvr|dvr|xvr|pvr|recorder|encoder)", re.I)
    recorder_like = [
        {
            "id": c["id"],
            "brand": c.get("brand"),
            "model": c.get("model"),
            "type": c.get("type"),
            "source": (c.get("sources") or [None])[0],
        }
        for c in cameras
        if recorder_pattern.search(c.get("model", "")) or recorder_pattern.search(c.get("id", ""))
    ]

    camera_ids = {c["id"] for c in cameras}
    nvr_ids = {n["id"] for n in nvrs}
    namespace_collisions = sorted(camera_ids & nvr_ids)
    collision_details = []
    for collision in namespace_collisions:
        camera = next(c for c in cameras if c["id"] == collision)
        recorder = next(n for n in nvrs if n["id"] == collision)
        collision_details.append(
            {
                "id": collision,
                "brand": camera.get("brand"),
                "model": camera.get("model"),
                "camera_type": camera.get("type"),
                "recorder_kind": recorder.get("kind"),
                "recorder_channels": recorder.get("channels"),
            }
        )

    # -----------------------------------------------------------------------
    # FOV / temperature / dimensions / lens / IP / IK / weight / resolution
    # -----------------------------------------------------------------------
    fov_categories: collections.Counter = collections.Counter()
    fov_examples: dict[str, list[dict]] = collections.defaultdict(list)
    for camera in cameras:
        value = camera.get("field_of_view_deg")
        if not value:
            continue
        category = fov_category(value)
        fov_categories[category] += 1
        if len(fov_examples[category]) < 3:
            fov_examples[category].append({"id": camera["id"], "value": value})
    fov_filled = sum(fov_categories.values())

    temp_categories: collections.Counter = collections.Counter()
    temp_implausible = []
    temp_examples: dict[str, list[dict]] = collections.defaultdict(list)
    for camera in cameras:
        value = camera.get("operating_temp_c")
        if not value:
            continue
        category, low, high = temp_category(value)
        temp_categories[category] += 1
        if category == "range" and (low < -80 or high > 100):
            temp_implausible.append(
                {"id": camera["id"], "value": value, "low": low, "high": high}
            )
        if len(temp_examples[category]) < 3:
            temp_examples[category].append({"id": camera["id"], "value": value})
    temp_filled = sum(temp_categories.values())
    temp_clean = temp_categories["range"] - len(temp_implausible)

    dims_categories: collections.Counter = collections.Counter()
    dims_examples: dict[str, list[dict]] = collections.defaultdict(list)
    question_mark_dims = []
    for camera in cameras:
        value = camera.get("dimensions_mm")
        if not value:
            continue
        category = dims_category(value)
        dims_categories[category] += 1
        if "?" in value and len(question_mark_dims) < 10:
            question_mark_dims.append({"id": camera["id"], "value": value})
        if len(dims_examples[category]) < 3:
            dims_examples[category].append({"id": camera["id"], "value": value})
    dims_filled = sum(dims_categories.values())
    dims_strict = (
        dims_categories["clean_3axis_mm"]
        + dims_categories["diameter_axis_mm"]
        + dims_categories["axis_labeled_3axis_mm"]
    )

    lens_categories: collections.Counter = collections.Counter()
    lens_examples: dict[str, list[dict]] = collections.defaultdict(list)
    varifocal_conflicts = {"single_but_varifocal_true": 0, "range_but_varifocal_false": 0}
    varifocal_missing = {"single": 0, "range": 0}
    for camera in cameras:
        lens = camera.get("lens") or {}
        value = lens.get("focal_length_mm")
        if not value:
            continue
        category = lens_category(value)
        lens_categories[category] += 1
        if len(lens_examples[category]) < 3:
            lens_examples[category].append({"id": camera["id"], "value": value})
        flag = lens.get("varifocal")
        if category == "single" and flag is True:
            varifocal_conflicts["single_but_varifocal_true"] += 1
        if category == "range" and flag is False:
            varifocal_conflicts["range_but_varifocal_false"] += 1
        if category in varifocal_missing and flag is None:
            varifocal_missing[category] += 1
    lens_filled = sum(lens_categories.values())
    lens_strict_count = lens_categories["single"] + lens_categories["range"]

    ip_categories: collections.Counter = collections.Counter()
    ip_examples: dict[str, list[dict]] = collections.defaultdict(list)
    for camera in cameras:
        value = camera.get("ip_rating")
        if not value:
            ip_categories["absent"] += 1
            continue
        category = ip_category(value)
        ip_categories[category] += 1
        if len(ip_examples[category]) < 5:
            ip_examples[category].append({"id": camera["id"], "value": value})

    ik_categories: collections.Counter = collections.Counter()
    for camera in cameras:
        value = camera.get("ik_rating")
        if not value:
            ik_categories["absent"] += 1
        else:
            ik_categories[ik_category(value)] += 1

    weights = [c["weight_g"] for c in cameras if isinstance(c.get("weight_g"), (int, float))]
    weight_summary = {
        "present": len(weights),
        "non_numeric": sum(1 for c in cameras if c.get("weight_g") is not None and not isinstance(c.get("weight_g"), (int, float))),
        "min_g": min(weights) if weights else None,
        "max_g": max(weights) if weights else None,
        "over_50kg": sum(1 for value in weights if value > 50_000),
        "under_10g": sum(1 for value in weights if value < 10),
    }

    resolution_missing_wh = []
    resolution_missing_label = []
    resolution_mismatch = []
    resolution_over_200 = []
    for camera in cameras:
        resolution = camera.get("resolution") or {}
        mp = resolution.get("megapixels")
        width = resolution.get("max_width")
        height = resolution.get("max_height")
        if not width or not height:
            resolution_missing_wh.append(camera["id"])
        if not resolution.get("label"):
            resolution_missing_label.append(camera["id"])
        if mp and width and height:
            calculated = width * height / 1_000_000
            if abs(calculated - mp) / max(mp, 0.1) > 0.10 and abs(calculated - mp) > 0.15:
                if len(resolution_mismatch) < 8:
                    resolution_mismatch.append(
                        {
                            "id": camera["id"],
                            "megapixels": mp,
                            "width": width,
                            "height": height,
                            "calculated": round(calculated, 2),
                        }
                    )
        if mp and mp > 200:
            resolution_over_200.append({"id": camera["id"], "megapixels": mp})

    resolution = {
        "megapixels_present": sum(
            1 for c in cameras if (c.get("resolution") or {}).get("megapixels") is not None
        ),
        "width_height_present": len(cameras) - len(resolution_missing_wh),
        "label_present": len(cameras) - len(resolution_missing_label),
        "megapixels_width_height_mismatch": len(
            [
                c
                for c in cameras
                if (c.get("resolution") or {}).get("megapixels")
                and (c.get("resolution") or {}).get("max_width")
                and (c.get("resolution") or {}).get("max_height")
                and abs(
                    ((c["resolution"]["max_width"] * c["resolution"]["max_height"]) / 1_000_000)
                    - c["resolution"]["megapixels"]
                )
                / max(c["resolution"]["megapixels"], 0.1)
                > 0.10
                and abs(
                    ((c["resolution"]["max_width"] * c["resolution"]["max_height"]) / 1_000_000)
                    - c["resolution"]["megapixels"]
                )
                > 0.15
            ]
        ),
        "megapixels_over_200": resolution_over_200,
        "mismatch_examples": resolution_mismatch,
    }

    # -----------------------------------------------------------------------
    # NVRs
    # -----------------------------------------------------------------------
    nvr_ids_counter = collections.Counter(n["id"] for n in nvrs)
    nvr_brand_counts = collections.Counter(n.get("brand", "") for n in nvrs)
    nvr_kind_counts = collections.Counter(n.get("kind", "") for n in nvrs)
    nvr_required = nvr_schema.get("required", [])
    nvr_required_missing = {
        key: sum(1 for n in nvrs if key not in n or not filled(n[key]))
        for key in nvr_required
    }
    nvr_empty_channels = [n["id"] for n in nvrs if not filled(n.get("channels"))]
    nvr_empty_sources = [n["id"] for n in nvrs if not filled(n.get("sources"))]
    nvr_dates = [
        dt.date.fromisoformat(n["last_verified"])
        for n in nvrs
        if isinstance(n.get("last_verified"), str)
    ]

    raw_by_id = {n["id"]: n for n in raw_nvrs}
    release_by_id = {n["id"]: n for n in nvrs}
    raw_extra_keys: collections.Counter = collections.Counter()
    value_differences = 0
    added_dates = []
    for key, raw_record in raw_by_id.items():
        release_record = release_by_id.get(key)
        if release_record is None:
            continue
        extra = set(raw_record) - set(release_record)
        raw_extra_keys.update(extra)
        for field in set(raw_record) & set(release_record):
            if raw_record[field] != release_record[field]:
                value_differences += 1
        if "added" in raw_record:
            added_dates.append(raw_record["added"])

    nvrs_summary = {
        "total": len(nvrs),
        "unique_ids": len(nvr_ids_counter),
        "duplicate_ids": sum(1 for count in nvr_ids_counter.values() if count > 1),
        "brands": len(nvr_brand_counts),
        "top_brands": nvr_brand_counts.most_common(10),
        "kinds": dict(nvr_kind_counts),
        "required_missing": nvr_required_missing,
        "empty_channels": len(nvr_empty_channels),
        "empty_channels_ids": nvr_empty_channels,
        "empty_sources": len(nvr_empty_sources),
        "schema_validation": nvr_validation,
        "extra_keys_vs_schema": nvr_extra_vs_schema,
        "last_verified_min": min(nvr_dates).isoformat() if nvr_dates else None,
        "last_verified_max": max(nvr_dates).isoformat() if nvr_dates else None,
        "release_vs_raw": {
            "ids_equal": set(raw_by_id) == set(release_by_id),
            "records_differing_only_by_extra_keys": value_differences == 0,
            "raw_extra_keys": dict(raw_extra_keys),
            "added_date_min": min(added_dates) if added_dates else None,
            "added_date_max": max(added_dates) if added_dates else None,
        },
    }

    # -----------------------------------------------------------------------
    # CSV consistency
    # -----------------------------------------------------------------------
    with cameras_csv_path.open(newline="", encoding="utf-8") as fh:
        reader = csv.reader(fh)
        csv_header = next(reader)
        csv_rows = list(reader)
    csv_ids = {row[0] for row in csv_rows}
    csv_summary = {
        "columns": len(csv_header),
        "column_names": csv_header,
        "rows": len(csv_rows),
        "unique_ids": len(csv_ids),
        "ids_match_json": csv_ids == camera_ids,
    }

    # -----------------------------------------------------------------------
    # Upstream claims
    # -----------------------------------------------------------------------
    readme_text = (repo_dir / "README.md").read_text(encoding="utf-8")
    coverage_text = (repo_dir / "COVERAGE.md").read_text(encoding="utf-8")
    readme_camera_match = re.search(r"([\d,]+)\s+CCTV\s*/\s*IP camera models", readme_text)
    readme_brand_match = re.search(r"covering\s+([\d,]+)\s+brands", readme_text)
    coverage_camera_match = re.search(r"\*\*([\d,]+) cameras\*\*", coverage_text)
    coverage_brand_match = re.search(r"across \*\*([\d,]+) brands\*\*", coverage_text)
    coverage_date_match = re.search(r"Last updated: ([\d-]+)", coverage_text)

    readme_cameras = int(readme_camera_match.group(1).replace(",", "")) if readme_camera_match else None
    readme_brands = int(readme_brand_match.group(1).replace(",", "")) if readme_brand_match else None
    coverage_cameras = int(coverage_camera_match.group(1).replace(",", "")) if coverage_camera_match else None
    coverage_brands = int(coverage_brand_match.group(1).replace(",", "")) if coverage_brand_match else None

    upstream = {
        "readme": {
            "claimed_cameras": readme_cameras,
            "claimed_brands": readme_brands,
            "matches_release": readme_cameras == len(cameras) and readme_brands == len(brand_counts),
        },
        "coverage": {
            "claimed_cameras": coverage_cameras,
            "claimed_brands": coverage_brands,
            "last_updated": coverage_date_match.group(1) if coverage_date_match else None,
            "camera_delta_vs_release": (len(cameras) - coverage_cameras) if coverage_cameras is not None else None,
            "brand_delta_vs_release": (len(brand_counts) - coverage_brands) if coverage_brands is not None else None,
        },
        "release_metadata": {
            "version": release_meta.get("version"),
            "tag": release_meta.get("tag"),
            "commit_sha": release_meta.get("commit_sha"),
            "camera_count": release_meta.get("camera_count"),
            "recorder_count": release_meta.get("recorder_count"),
            "matches_camera_count": release_meta.get("camera_count") == len(cameras),
            "matches_recorder_count": release_meta.get("recorder_count") == len(nvrs),
        },
    }

    # -----------------------------------------------------------------------
    # Targeted credential scan (evidence only; values are not recorded)
    # -----------------------------------------------------------------------
    camera_credential_scan = credential_scan(cameras)
    nvr_credential_scan = credential_scan(nvrs)
    camera_configs_present = sum(1 for c in cameras if isinstance(c.get("configs"), dict))
    camera_config_url_strings = sum(
        1
        for c in cameras
        if isinstance(c.get("configs"), dict)
        for text in iter_strings(c["configs"])
        if "rtsp://" in text.lower() or "http://" in text.lower()
    )
    source_urls_with_userinfo = sum(
        1
        for record in [*cameras, *nvrs]
        for source in (record.get("sources") or [])
        if CREDENTIAL_PATTERNS[0].search(source)
    )
    credential_summary = {
        "method": "Targeted pattern scan over strings excluding top-level sources; values redacted and not recorded.",
        "cameras": camera_credential_scan,
        "nvrs": nvr_credential_scan,
        "camera_configs_present": camera_configs_present,
        "camera_config_url_strings": camera_config_url_strings,
        "source_urls_with_userinfo": source_urls_with_userinfo,
    }

    # -----------------------------------------------------------------------
    # Checks and verdict
    # -----------------------------------------------------------------------
    checks = {
        "release_asset_digests_match": all(item.get("matches") for item in asset_checks),
        "release_member_checksums_match": all(
            item.get("bytes_match") and item.get("sha256_match") for item in member_checks
        ),
        "camera_count_matches_metadata": release_meta.get("camera_count") == len(cameras),
        "recorder_count_matches_metadata": release_meta.get("recorder_count") == len(nvrs),
        "csv_ids_match_json": csv_summary["ids_match_json"],
        "camera_ids_unique": not duplicate_ids,
        "camera_id_pattern_valid": not invalid_id_pattern,
        "brand_model_exact_duplicates_absent": not exact_duplicate_groups,
        "brand_model_normalized_duplicates_absent": not normalized_duplicate_groups,
        "published_schema_accepts_all_release_records": published_validation["invalid_records"] == 0,
        "extended_schema_accepts_all_release_records": extended_validation["invalid_records"] == 0,
        "all_cameras_have_sources": not empty_sources,
        "all_nvrs_have_sources": not nvr_empty_sources,
        "release_nvr_ids_match_raw": nvrs_summary["release_vs_raw"]["ids_equal"],
        "release_nvr_values_match_raw": nvrs_summary["release_vs_raw"]["records_differing_only_by_extra_keys"],
    }

    verdict = {
        "checksum_and_count_integrity": checks["release_asset_digests_match"]
        and checks["release_member_checksums_match"]
        and checks["camera_count_matches_metadata"]
        and checks["recorder_count_matches_metadata"],
        "schema_integrity_with_extended_release_schema": checks["published_schema_accepts_all_release_records"]
        or checks["extended_schema_accepts_all_release_records"],
        "catalogue_unique_ids": checks["camera_ids_unique"] and checks["camera_id_pattern_valid"],
        "provenance_complete": checks["all_cameras_have_sources"],
        "import_approved": False,
        "approval_reason": "CC0/trademark review (OD-011, B-009) and the import profile are unresolved",
    }

    results = {
        "source": {
            "release_version": release_meta.get("version"),
            "tag": release_meta.get("tag"),
            "commit_sha": release_meta.get("commit_sha"),
            "commit_date": release_meta.get("commit_date"),
            "generated_at": release_meta.get("generated_at"),
            "release_files": release_files,
            "repo_files": repo_files,
            "release_asset_checks": asset_checks,
            "release_member_checks": member_checks,
        },
        "cameras": {
            "total": len(cameras),
            "unique_ids": len(ids),
            "duplicate_ids": duplicate_ids,
            "invalid_id_pattern": invalid_id_pattern,
            "brands_raw_unique": len(brand_counts),
            "brands_casefold_unique": len({norm_text(b) for b in brand_counts}),
            "top_brands": brand_counts.most_common(10),
            "types": dict(type_counts),
            "top_level_key_presence": dict(key_union.most_common()),
            "extra_keys_vs_published_schema": extra_keys,
            "schema_properties_absent_from_data": missing_schema_properties,
            "schema_validation": {
                "published": published_validation,
                "extended_release": extended_validation,
            },
            "generated_fields": generated_field_counts,
            "records_with_generated_fields": with_generated,
            "fill": fill,
            "composite_readiness": composite,
            "provenance": provenance,
            "duplicates": {
                "exact_brand_model_groups": len(exact_duplicate_groups),
                "exact_brand_model_extra_rows": sum(len(group) - 1 for group in exact_duplicate_groups),
                "normalized_brand_model_groups": len(normalized_duplicate_groups),
                "normalized_brand_model_extra_rows": sum(len(group) - 1 for group in normalized_duplicate_groups),
                "details": duplicate_details,
            },
            "recorder_like_model_records": recorder_like,
            "namespace_collisions_with_nvrs": collision_details,
        },
        "free_text": {
            "fov": {
                "filled": fov_filled,
                "categories": dict(fov_categories),
                "explicit_total": fov_categories["explicit_single"] + fov_categories["explicit_range"],
                "explicit_pct_of_filled": pct(
                    fov_categories["explicit_single"] + fov_categories["explicit_range"],
                    fov_filled,
                ),
                "examples": dict(fov_examples),
            },
            "temperature": {
                "filled": temp_filled,
                "categories": dict(temp_categories),
                "clean_plausible": temp_clean,
                "implausible": temp_implausible,
                "examples": dict(temp_examples),
            },
            "dimensions": {
                "filled": dims_filled,
                "categories": dict(dims_categories),
                "strict_total": dims_strict,
                "strict_pct_of_filled": pct(dims_strict, dims_filled),
                "question_mark_examples": question_mark_dims,
                "examples": dict(dims_examples),
            },
            "lens": {
                "filled": lens_filled,
                "categories": dict(lens_categories),
                "strict_total": lens_strict_count,
                "strict_pct_of_filled": pct(lens_strict_count, lens_filled),
                "varifocal_conflicts": varifocal_conflicts,
                "varifocal_missing": varifocal_missing,
                "examples": dict(lens_examples),
            },
            "ip_rating": {
                "categories": dict(ip_categories),
                "examples": dict(ip_examples),
            },
            "ik_rating": {
                "categories": dict(ik_categories),
            },
            "weight_g": weight_summary,
            "resolution": resolution,
        },
        "nvrs": nvrs_summary,
        "csv": csv_summary,
        "upstream_claims": upstream,
        "credential_scan": credential_summary,
        "checks": checks,
        "verdict": verdict,
    }

    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", encoding="utf-8") as fh:
        json.dump(results, fh, indent=2, ensure_ascii=False)
        fh.write("\n")

    print(f"Wrote {output_path}")
    print(f"Cameras: {len(cameras)}; brands: {len(brand_counts)}; NVRs: {len(nvrs)}")
    print(
        "Schema invalid: published="
        f"{published_validation['invalid_records']}, extended="
        f"{extended_validation['invalid_records']}"
    )
    print(
        "Strict-ready catalogue records: "
        f"{composite['strict_ready']} ({composite['strict_ready_pct']}%)"
    )
    print(
        "Free-text explicit FOV: "
        f"{fov_categories['explicit_single'] + fov_categories['explicit_range']}/{fov_filled}"
    )
    print(
        "Free-text strict dimensions: "
        f"{dims_strict}/{dims_filled}"
    )
    print(
        "Free-text strict lens: "
        f"{lens_strict_count}/{lens_filled}"
    )
    print(
        "Credential-related records: "
        f"cameras={camera_credential_scan['records_with_match']}, "
        f"nvrs={nvr_credential_scan['records_with_match']} (values redacted)"
    )
    print(f"Checks: {json.dumps(checks, ensure_ascii=False)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
