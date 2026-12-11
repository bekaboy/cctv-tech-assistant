#!/usr/bin/env python3
"""Build the offline CCTV device catalogue.

Inputs are pinned public datasets. The compiler validates, quarantines, sanitizes and
normalizes them into one read-only SQLite database for the mobile app.

Usage:
  python3 tools/catalogue/build_catalogue.py \
    --cameras /tmp/opencode/data-check/release/cameras.json \
    --nvrs /tmp/opencode/data-check/release/nvrs.json \
    --netbox /tmp/opencode/data-check/netbox-device-types \
    --out apps/mobile/assets/catalogue/catalogue.db \
    --web-out apps/mobile/assets/catalogue/catalogue.web.json \
    --report /tmp/opencode/catalogue-report.json

The script never fetches anything. Download and verify the pinned inputs first.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import html
import ipaddress
import json
import os
import re
import sqlite3
import sys
import urllib.parse
from collections import Counter, defaultdict
from pathlib import Path

try:
    import yaml
except ImportError:  # pragma: no cover - build environment only
    print("PyYAML is required: python3 -m pip install pyyaml", file=sys.stderr)
    raise

ROOT = Path(__file__).resolve().parents[2]
SCHEMA = Path(__file__).with_name("schema.sql")
GUIDES = Path(__file__).with_name("guides.json")

CH_BAS_TAG = "v2.38.0"
CH_BAS_COMMIT = "41d32787190c409b3be7c9d5da59aaf0a3cf3908"
CH_BAS_RELEASE = f"https://github.com/ch-bas/cctv-camera-database/releases/tag/{CH_BAS_TAG}"
CAMERA_SHA = "9e3607d079e6efd9cb3437b064a789965056bda266f03dfefd500c5988190aab"
NVR_SHA = "c49af6f33936be199d71bb80136fefa3987b3ebcadc359b963432457c84e43fe"

NETBOX_COMMIT = "87795f828bec06d408327727597ec435e5886df7"
NETBOX_COMMIT_DATE = "2026-12-10"
NETBOX_REPO = "https://github.com/netbox-community/devicetype-library"

CATALOGUE_VERSION = "2026.12.11.1"
PARSER_VERSION = "1"
STALE_DAYS = 730

# Versioned compact spec encoding. The app decodes the bitmask and values with the
# same key order. Never reorder a list without bumping SPEC_CODEC.
SPEC_CODEC = "array-v1"
CAMERA_SPEC_KEYS = (
    "res", "sensor", "lens", "fov", "night", "power", "psrc", "conn", "proto",
    "video", "audio", "storage", "ptz", "ip", "ik", "env", "temp", "dims",
    "wt_g", "soc", "cloud", "markets", "status", "year", "eos", "eol", "gen",
    "ndaa", "features",
)
RECORDER_SPEC_KEYS = (
    "ch", "rec_kind", "analog", "outputs", "storage", "net", "poe", "proto",
    "bw", "alarm", "audio", "usb", "remote", "wt_cond", "power", "form", "dims",
    "wt_g", "temp", "ndaa", "cloud", "status", "year", "compat", "features",
)
NETWORK_SPEC_KEYS = (
    "desc", "part", "u", "full", "wt", "ports", "eth", "eth_types", "wifi_n",
    "wifi_types", "radios", "poe", "io",
)
SPEC_KEYS = {
    "camera": CAMERA_SPEC_KEYS,
    "recorder": RECORDER_SPEC_KEYS,
    "network": NETWORK_SPEC_KEYS,
}

CAMERA_TYPES = {
    "bullet",
    "dome",
    "turret",
    "ptz",
    "dual-lens",
    "fisheye",
    "covert",
    "box",
    "panoramic",
    "floodlight",
    "doorbell",
}

TAG_RE = re.compile(r"<[^>]{0,500}>")
CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
WS_RE = re.compile(r"\s+")
URL_RE = re.compile(r"https?://[^\s<>()\[\]\"']+")
CRED_RE = re.compile(
    r"(?i)(?:\b(?:password|passwd|pwd|passcode)\b\s*[:=]"
    r"|\b(?:default|factory)\s+(?:password|login|credential)s?\b"
    r"|\b(?:admin|root|user)\s*[:/]\s*(?:admin|password|pass(?:word)?|12345|123456)\b"
    r"|(?:rtsp|http|https)://[^/\s:@]+:[^/\s@]+@)"
)
RECORDER_LIKE_RE = re.compile(
    r"(?i)(?:^|[-_ ])(?:nvr|dvr|xvr|pvr|recorder|encoder)\d*(?:$|[-_ ])"
)
AP_RE = re.compile(
    r"(?i)\b(?:access\s*point|wireless\s+ap|wifi\s+ap|aironet|air-ap|meraki\s+mr"
    r"|unifi\s+(?:uap|u6|u7|ux)|uap-|u6[- ]|u7[- ]|aruba\s+ap|instant\s+on"
    r"|ruckus|zoneflex|omada|eap\d|gwn\d|ecw\d|cnpilot|airengine|nwa-|wac-|dap-|wax\d|wap-)"
)
SWITCH_RE = re.compile(r"(?i)\b(?:switch|switching|poe\s+switch)\b")
ROUTER_RE = re.compile(r"(?i)\b(?:router|gateway|firewall|edge\s*router)\b")
COMPUTER_RE = re.compile(
    r"(?i)\b(?:mini\s*pc|thin\s*client|workstation|laptop|notebook|desktop|nuc|micro\s*server|rack\s*server)\b"
)

NETBOX_ETH_PREFIXES = (
    "100base-",
    "1000base-",
    "2.5gbase-",
    "5gbase-",
    "10gbase-",
    "25gbase-",
    "40gbase-",
    "50gbase-",
    "100gbase-",
    "200gbase-",
    "400gbase-",
    "800gbase-",
)


def utc_now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat()


def file_sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def compact(value) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def encode_spec(kind: str, spec: dict) -> str:
    """Encode a spec dict as [presence-bitmask, present values...]."""
    keys = SPEC_KEYS[kind]
    mask = 0
    values = []
    for index, key in enumerate(keys):
        value = spec.get(key)
        if value in (None, "", [], {}):
            continue
        mask |= 1 << index
        values.append(value)
    return compact([mask, *values])


def decode_spec(kind: str, encoded) -> dict:
    keys = SPEC_KEYS[kind]
    if not isinstance(encoded, list) or not encoded:
        return {}
    mask = int(encoded[0])
    value_index = 1
    out = {}
    for index, key in enumerate(keys):
        if mask & (1 << index):
            if value_index >= len(encoded):
                break
            out[key] = encoded[value_index]
            value_index += 1
    return out


def clean_text(value, limit: int = 400) -> str:
    if value is None:
        return ""
    if not isinstance(value, str):
        value = str(value)
    value = html.unescape(value)
    value = TAG_RE.sub(" ", value)
    value = CTRL_RE.sub(" ", value)
    value = WS_RE.sub(" ", value).strip()
    if len(value) > limit:
        value = value[: limit - 1].rstrip() + "…"
    return value


def clean_string_list(values, limit: int = 12, item_limit: int = 160) -> list[str]:
    if not isinstance(values, (list, tuple)):
        return []
    out: list[str] = []
    seen: set[str] = set()
    for value in values:
        text = clean_text(value, item_limit)
        if not text or len(text) < 2 or CRED_RE.search(text):
            continue
        key = text.casefold()
        if key in seen:
            continue
        seen.add(key)
        out.append(text)
        if len(out) >= limit:
            break
    return out


def is_valid_public_url(value: str) -> bool:
    if not isinstance(value, str) or len(value) > 2048:
        return False
    try:
        parsed = urllib.parse.urlparse(value)
    except ValueError:
        return False
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        return False
    if parsed.username or parsed.password:
        return False
    host = parsed.hostname.lower().strip(".")
    if not host or host == "localhost" or host.endswith(".local"):
        return False
    try:
        address = ipaddress.ip_address(host)
    except ValueError:
        return host.count(".") >= 1 or host == "localhost"
    return not (
        address.is_private
        or address.is_loopback
        or address.is_link_local
        or address.is_reserved
        or address.is_multicast
        or address.is_unspecified
    )


def normalize_identity(value: str) -> str:
    value = clean_text(value, 300).casefold()
    value = re.sub(r"[‐‑‒–—−]", "-", value)
    value = re.sub(r"[_\s]+", "-", value)
    value = re.sub(r"-{2,}", "-", value)
    return value.strip("-")


def normalize_search(value: str) -> str:
    value = clean_text(value, 300).casefold()
    value = re.sub(r"[^\w\u1200-\u137f.+]+", " ", value)
    return WS_RE.sub(" ", value).strip()


def display_title(brand: str, model: str) -> str:
    if model.casefold().startswith(brand.casefold()):
        return model
    return f"{brand} {model}"


def add_if(target: dict, key: str, value, cleaner=clean_text):
    if value is None:
        return
    if isinstance(value, str):
        value = cleaner(value)
        if not value:
            return
    elif isinstance(value, (list, tuple, dict)) and not value:
        return
    target[key] = value


def trim_trailing_null(values: list) -> list:
    while values and values[-1] is None:
        values.pop()
    return values


def camera_spec(record: dict) -> dict:
    spec: dict = {}

    resolution = record.get("resolution") or {}
    if isinstance(resolution, dict) and resolution:
        row = [
            resolution.get("megapixels"),
            resolution.get("max_width"),
            resolution.get("max_height"),
            clean_text(resolution.get("label"), 24) or None,
        ]
        row = trim_trailing_null(row)
        if row:
            spec["res"] = row

    add_if(spec, "sensor", record.get("sensor"), lambda v: clean_text(v, 120))

    lens = record.get("lens") or {}
    if isinstance(lens, dict) and lens:
        row: dict = {}
        if lens.get("count"):
            row["n"] = lens["count"]
        if lens.get("focal_length_mm"):
            row["mm"] = clean_text(lens["focal_length_mm"], 80)
        if lens.get("aperture"):
            row["ap"] = clean_text(lens["aperture"], 40)
        if lens.get("varifocal"):
            row["vf"] = True
        if row:
            spec["lens"] = row

    add_if(spec, "fov", record.get("field_of_view_deg"), lambda v: clean_text(v, 180))

    night = record.get("night_vision") or {}
    if isinstance(night, dict) and night:
        row = {}
        if night.get("type"):
            row["t"] = clean_text(night["type"], 20)
        if night.get("range_m") is not None:
            row["r"] = night["range_m"]
        if night.get("min_lux") is not None:
            row["lux"] = night["min_lux"]
        if night.get("min_lux_color") is not None:
            row["luxc"] = night["min_lux_color"]
        if row:
            spec["night"] = row

    power = record.get("power") or {}
    if isinstance(power, dict) and power:
        row = {}
        if power.get("method"):
            row["m"] = clean_text(power["method"], 200)
        if power.get("consumption_w") is not None:
            row["w"] = power["consumption_w"]
        if power.get("voltage"):
            row["v"] = clean_text(power["voltage"], 80)
        if power.get("poe_class") is not None:
            row["pc"] = power["poe_class"]
        if row:
            spec["power"] = row

    add_if(spec, "psrc", clean_string_list(record.get("power_source"), 8, 24))
    add_if(spec, "conn", clean_string_list(record.get("connectivity"), 8, 24))
    add_if(spec, "proto", clean_string_list(record.get("protocols"), 10, 24))

    video = record.get("video") or {}
    if isinstance(video, dict) and video:
        row = {}
        codecs = clean_string_list(video.get("codecs"), 8, 24)
        if codecs:
            row["c"] = codecs
        if video.get("max_fps") is not None:
            row["fps"] = video["max_fps"]
        streams = []
        for stream in (video.get("streams") or [])[:3]:
            if not isinstance(stream, dict):
                continue
            item = [
                clean_text(stream.get("name"), 24) or None,
                clean_text(stream.get("resolution"), 40) or None,
                stream.get("fps"),
            ]
            item = trim_trailing_null(item)
            if item:
                streams.append(item)
        if streams:
            row["s"] = streams
        if row:
            spec["video"] = row

    audio = record.get("audio") or {}
    if isinstance(audio, dict) and audio:
        row = {}
        if audio.get("microphone"):
            row["mic"] = True
        if audio.get("speaker"):
            row["spk"] = True
        if audio.get("two_way"):
            row["2way"] = True
        if row:
            spec["audio"] = row

    storage = record.get("storage") or {}
    if isinstance(storage, dict) and storage:
        row = {}
        if storage.get("onboard"):
            row["on"] = True
        if storage.get("max_microsd_gb") is not None:
            row["sd"] = storage["max_microsd_gb"]
        if storage.get("nvr_compatible"):
            row["nvr"] = True
        if storage.get("cloud"):
            row["cloud"] = True
        if row:
            spec["storage"] = row

    ptz = record.get("ptz") or {}
    if isinstance(ptz, dict) and ptz:
        row = {}
        if ptz.get("autotracking"):
            row["at"] = True
        if ptz.get("onvif_ptz"):
            row["onvif"] = clean_text(ptz["onvif_ptz"], 24)
        if row:
            spec["ptz"] = row

    add_if(spec, "ip", record.get("ip_rating"), lambda v: clean_text(v, 24))
    add_if(spec, "ik", record.get("ik_rating"), lambda v: clean_text(v, 24))
    add_if(spec, "env", clean_string_list(record.get("environment"), 4, 24))
    add_if(spec, "temp", record.get("operating_temp_c"), lambda v: clean_text(v, 80))
    add_if(spec, "dims", record.get("dimensions_mm"), lambda v: clean_text(v, 120))
    if record.get("weight_g") is not None:
        spec["wt_g"] = record["weight_g"]
    add_if(spec, "soc", record.get("soc"), lambda v: clean_text(v, 100))
    add_if(spec, "cloud", record.get("cloud_dependency"), lambda v: clean_text(v, 24))
    add_if(spec, "markets", clean_string_list(record.get("markets"), 10, 40))
    add_if(spec, "status", record.get("status"), lambda v: clean_text(v, 24))
    add_if(spec, "gen", record.get("generation"), lambda v: clean_text(v, 80))
    if isinstance(record.get("ndaa_compliant"), bool):
        spec["ndaa"] = record["ndaa_compliant"]
    for src, dst in (
        ("release_year", "year"),
        ("end_of_sale_year", "eos"),
        ("end_of_support_year", "eol"),
    ):
        if isinstance(record.get(src), int):
            spec[dst] = record[src]

    features = clean_string_list(record.get("features"), 5, 160)
    if features:
        spec["features"] = features

    return spec


def recorder_spec(record: dict) -> dict:
    spec: dict = {}

    channels = record.get("channels") or {}
    if isinstance(channels, dict) and channels:
        row = {}
        for key in ("ip", "analog", "total"):
            if channels.get(key) is not None:
                row[key] = channels[key]
        if row:
            spec["ch"] = row

    kind = clean_text(record.get("kind"), 24)
    if kind:
        spec["rec_kind"] = kind

    add_if(spec, "analog", clean_string_list(record.get("analog_formats"), 8, 24))

    video = record.get("video") or {}
    if isinstance(video, dict) and video:
        outputs = clean_string_list(video.get("outputs"), 5, 180)
        if outputs:
            spec["outputs"] = outputs
        for key in ("recording_resolution", "max_resolution"):
            if video.get(key):
                spec[f"video_{key}"] = clean_text(video[key], 120)

    storage = record.get("storage") or {}
    if isinstance(storage, dict) and storage:
        row = {}
        for src, dst in (
            ("bays", "bays"),
            ("interface", "if"),
            ("max_capacity_per_bay_tb", "max_tb"),
            ("built_in", "built"),
            ("max_total_tb", "total_tb"),
        ):
            if storage.get(src) not in (None, ""):
                row[dst] = (
                    storage[src]
                    if not isinstance(storage[src], str)
                    else clean_text(storage[src], 100)
                )
        if row:
            spec["storage"] = row

    network = record.get("network") or {}
    if isinstance(network, dict) and network:
        row = {}
        if network.get("ethernet_ports") is not None:
            row["ports"] = network["ethernet_ports"]
        if network.get("ethernet_speed_mbps") is not None:
            row["mbps"] = network["ethernet_speed_mbps"]
        if row:
            spec["net"] = row

    poe = record.get("poe") or {}
    if isinstance(poe, dict) and poe:
        row = {}
        if poe.get("ports") is not None:
            row["ports"] = poe["ports"]
        if poe.get("budget_w") is not None:
            row["w"] = poe["budget_w"]
        if poe.get("standard"):
            row["std"] = clean_text(poe["standard"], 40)
        if row:
            spec["poe"] = row

    add_if(spec, "proto", clean_string_list(record.get("protocols"), 10, 24))

    bandwidth = record.get("bandwidth") or {}
    if isinstance(bandwidth, dict) and bandwidth:
        row = {}
        if bandwidth.get("incoming_mbps") is not None:
            row["in"] = bandwidth["incoming_mbps"]
        if bandwidth.get("outgoing_mbps") is not None:
            row["out"] = bandwidth["outgoing_mbps"]
        if row:
            spec["bw"] = row

    alarm = record.get("alarm") or {}
    if isinstance(alarm, dict) and alarm:
        row = {}
        if alarm.get("inputs") is not None:
            row["in"] = alarm["inputs"]
        if alarm.get("outputs") is not None:
            row["out"] = alarm["outputs"]
        if row:
            spec["alarm"] = row

    audio = record.get("audio") or {}
    if isinstance(audio, dict) and audio:
        row = {}
        if audio.get("inputs") is not None:
            row["in"] = audio["inputs"]
        if audio.get("outputs") is not None:
            row["out"] = audio["outputs"]
        if audio.get("two_way"):
            row["2way"] = True
        if row:
            spec["audio"] = row

    if record.get("usb_ports") is not None:
        spec["usb"] = record["usb_ports"]
    if record.get("remote_connections") is not None:
        spec["remote"] = record["remote_connections"]
    if record.get("weight_condition"):
        spec["wt_cond"] = clean_text(record["weight_condition"], 24)

    power = record.get("power") or {}
    if isinstance(power, dict) and power:
        row = {}
        if power.get("supply"):
            row["supply"] = clean_text(power["supply"], 160)
        if power.get("consumption_w") is not None:
            row["w"] = power["consumption_w"]
        if power.get("voltage"):
            row["v"] = clean_text(power["voltage"], 80)
        if row:
            spec["power"] = row

    add_if(spec, "form", record.get("form_factor"), lambda v: clean_text(v, 120))
    add_if(spec, "dims", record.get("dimensions_mm"), lambda v: clean_text(v, 120))
    if record.get("weight_g") is not None:
        spec["wt_g"] = record["weight_g"]
    add_if(spec, "temp", record.get("operating_temp_c"), lambda v: clean_text(v, 80))
    if isinstance(record.get("ndaa_compliant"), bool):
        spec["ndaa"] = record["ndaa_compliant"]
    add_if(spec, "cloud", record.get("cloud_dependency"), lambda v: clean_text(v, 24))
    add_if(spec, "status", record.get("status"), lambda v: clean_text(v, 24))
    if isinstance(record.get("release_year"), int):
        spec["year"] = record["release_year"]

    compatible = [clean_text(item, 160) for item in record.get("compatible_cameras") or []]
    compatible = [item for item in compatible if item]
    if compatible:
        spec["compat"] = compatible[:50]
        spec["compat_n"] = len(compatible)

    features = clean_string_list(record.get("features"), 5, 160)
    if features:
        spec["features"] = features

    return spec


def is_ethernet(interface_type: str) -> bool:
    if not interface_type:
        return False
    return interface_type.startswith(NETBOX_ETH_PREFIXES) or interface_type.endswith("base-t")


def is_wireless(interface_type: str) -> bool:
    return bool(interface_type) and interface_type.startswith("ieee802.11")


def netbox_category(record: dict) -> tuple[str | None, str]:
    interfaces = [item for item in record.get("interfaces") or [] if isinstance(item, dict)]
    eth = [i for i in interfaces if is_ethernet(str(i.get("type") or ""))]
    wifi = [i for i in interfaces if is_wireless(str(i.get("type") or ""))]
    pse = [i for i in eth if i.get("poe_mode") == "pse"]
    text = " ".join(
        clean_text(record.get(key), 800)
        for key in ("model", "part_number", "description", "comments", "slug")
    ).lower()

    if COMPUTER_RE.search(text) and not AP_RE.search(text):
        return None, "excluded: general-purpose computer"
    if not eth and not wifi:
        return None, "excluded: no Ethernet or wireless interfaces"

    if AP_RE.search(text):
        return "access_point", "model, description or comments identify an access point"
    if SWITCH_RE.search(text) and len(eth) >= 4:
        if pse:
            return "poe_switch", "switch named in source and Power over Ethernet source ports present"
        return "switch", "switch named in model, description or comments"
    if ROUTER_RE.search(text):
        return "router", "router or gateway named in model, description or comments"
    if pse and len(eth) >= 4:
        return "poe_switch", "at least four Ethernet ports and Power over Ethernet source ports"
    if wifi:
        return "wireless_device", "wireless interfaces present; access-point role not confirmed"
    return None, "excluded: not a camera-adjacent network device"


def netbox_spec(record: dict) -> dict:
    interfaces = [item for item in record.get("interfaces") or [] if isinstance(item, dict)]
    eth = [i for i in interfaces if is_ethernet(str(i.get("type") or ""))]
    wifi = [i for i in interfaces if is_wireless(str(i.get("type") or ""))]
    pse = [i for i in eth if i.get("poe_mode") == "pse"]
    pd = [i for i in eth if i.get("poe_mode") == "pd"]

    spec: dict = {}
    add_if(spec, "desc", record.get("description"), lambda v: clean_text(v, 400))
    add_if(spec, "part", record.get("part_number"), lambda v: clean_text(v, 120))
    if record.get("u_height") is not None:
        spec["u"] = record["u_height"]
    if record.get("is_full_depth") is not None:
        spec["full"] = bool(record["is_full_depth"])
    if record.get("weight") is not None:
        spec["wt"] = [record["weight"], clean_text(record.get("weight_unit"), 8) or "kg"]

    groups: dict[tuple[str, str, str], dict] = {}
    for interface in interfaces:
        interface_type = clean_text(interface.get("type"), 60)
        if not interface_type:
            continue
        poe_mode = clean_text(interface.get("poe_mode"), 12)
        poe_type = clean_text(interface.get("poe_type"), 60)
        key = (interface_type, poe_mode, poe_type)
        group = groups.setdefault(
            key,
            {"n": 0, "t": interface_type, "names": []},
        )
        group["n"] += 1
        name = clean_text(interface.get("label") or interface.get("name"), 40)
        if name and len(group["names"]) < 6:
            group["names"].append(name)
    ports = []
    for group in sorted(groups.values(), key=lambda item: (-item["n"], item["t"])):
        item = {"n": group["n"], "t": group["t"]}
        if group["t"] in ("", None):
            continue
        if group["names"]:
            item["names"] = group["names"][:6]
        ports.append(item)
        if len(ports) >= 20:
            break
    if ports:
        spec["ports"] = ports

    if eth:
        speeds = sorted({str(i.get("type")) for i in eth if i.get("type")})
        spec["eth"] = len(eth)
        if len(speeds) <= 6:
            spec["eth_types"] = speeds
    if wifi:
        spec["wifi_n"] = len(wifi)
        spec["wifi_types"] = sorted({str(i.get("type")) for i in wifi if i.get("type")})
        radios = []
        for interface in wifi[:8]:
            radios.append(
                {
                    "t": clean_text(interface.get("type"), 40),
                    "n": clean_text(interface.get("name"), 40),
                    "l": clean_text(interface.get("label"), 80),
                }
            )
        if radios:
            spec["radios"] = radios
    if pse or pd:
        spec["poe"] = {"pse": len(pse), "pd": len(pd)}
        types = sorted(
            {
                clean_text(i.get("poe_type"), 60)
                for i in interfaces
                if i.get("poe_type")
            }
        )
        if types:
            spec["poe"]["std"] = types

    counts = {
        "power_ports": len(record.get("power-ports") or []),
        "power_outlets": len(record.get("power-outlets") or []),
        "console_ports": len(record.get("console-ports") or []),
        "module_bays": len(record.get("module-bays") or []),
    }
    counts = {key: value for key, value in counts.items() if value}
    if counts:
        spec["io"] = counts

    return spec


def extract_urls(record: dict) -> list[tuple[str, str]]:
    text = " ".join(
        str(record.get(key) or "") for key in ("description", "comments")
    )
    urls: list[tuple[str, str]] = []
    seen: set[str] = set()
    for match in URL_RE.findall(text):
        url = match.rstrip(".,;:)]}\"'")
        if not is_valid_public_url(url) or url in seen:
            continue
        seen.add(url)
        host = urllib.parse.urlparse(url).hostname or "Official page"
        urls.append(("Official link", url))
        if len(urls) >= 3:
            break
    return urls


def completeness_camera(spec: dict) -> int:
    keys = (
        "res",
        "sensor",
        "lens",
        "fov",
        "night",
        "power",
        "conn",
        "proto",
        "video",
        "ip",
        "dims",
        "wt_g",
        "features",
    )
    return round(100 * sum(1 for key in keys if key in spec) / len(keys))


def completeness_recorder(spec: dict) -> int:
    keys = ("ch", "outputs", "storage", "net", "poe", "power", "dims", "wt_g", "features")
    return round(100 * sum(1 for key in keys if key in spec) / len(keys))


def completeness_network(spec: dict) -> int:
    keys = ("desc", "ports", "poe", "wt", "eth")
    return round(100 * sum(1 for key in keys if key in spec) / len(keys))


def title_from_slug(slug: str) -> str:
    return " ".join(word.capitalize() for word in slug.split("-") if word)


class Builder:
    def __init__(
        self,
        out: Path,
        web_out: Path | None,
        version_out: Path | None,
        guides_path: Path | None,
    ):
        self.out = out
        self.web_out = web_out
        self.version_out = version_out
        self.guides_path = guides_path
        self.quarantine: Counter = Counter()
        self.quarantine_ids: dict[str, list[str]] = defaultdict(list)
        self.withheld: Counter = Counter()
        self.counts: Counter = Counter()
        self.compat_rows: list[tuple] = []
        self.link_rows: list[tuple] = []
        self.device_ids: dict[str, int] = {}
        self.camera_ids: set[str] = set()
        self.recorder_ids: set[str] = set()
        self.netbox_ids: set[str] = set()
        self.feature_bytes = 0
        self.source_bytes = 0
        self.spec_bytes = 0
        self.build_date = dt.date.today()

    # -- validation helpers -------------------------------------------------
    def hold(self, reason: str, public_id: str) -> None:
        self.quarantine[reason] += 1
        if len(self.quarantine_ids[reason]) < 40:
            self.quarantine_ids[reason].append(public_id)

    def sources_for(self, record: dict) -> tuple[list[str], str | None]:
        raw = record.get("sources")
        if not isinstance(raw, list) or not raw:
            return [], None
        urls: list[str] = []
        seen: set[str] = set()
        for value in raw:
            if not isinstance(value, str):
                return [], "invalid"
            url = value.strip()
            if not is_valid_public_url(url):
                return [], "invalid"
            if url not in seen:
                seen.add(url)
                urls.append(url)
        return urls, None

    def stale(self, last_verified: str | None) -> int:
        if not last_verified:
            return 0
        try:
            date = dt.date.fromisoformat(last_verified)
        except ValueError:
            return 0
        return 1 if (self.build_date - date).days > STALE_DAYS else 0

    # -- inserts ------------------------------------------------------------
    def insert_device(
        self,
        *,
        public_id: str,
        kind: str,
        category: str,
        brand: str,
        model: str,
        title: str,
        spec: dict,
        source_urls: list[str],
        aliases: list[str],
        last_verified: str | None,
        series: str | None,
        status: str | None,
        release_year: int | None,
        end_sale_year: int | None,
        end_support_year: int | None,
        completeness: int,
        category_note: str | None,
        dataset: str,
    ) -> int:
        brand = clean_text(brand, 160)
        model = clean_text(model, 240)
        title = clean_text(title, 300)
        source_urls = [url for url in source_urls if is_valid_public_url(url)]
        source_url = source_urls[0] if source_urls else None
        aliases = [clean_text(alias, 240) for alias in aliases if clean_text(alias, 240)]
        spec_json = encode_spec(kind, spec)
        alias_json = compact(aliases[:16])
        self.spec_bytes += len(spec_json.encode("utf-8"))
        if "features" in spec:
            self.feature_bytes += len(compact(spec["features"]).encode("utf-8"))

        cursor = self.cursor
        cursor.execute(
            """
            INSERT INTO device (
              public_id, kind, category, brand, brand_norm, model, model_norm, title,
              series, status, release_year, end_sale_year, end_support_year, last_verified,
              source_url, source_count, alias_json, spec_json, completeness,
              stale, category_note, dataset
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """,
            (
                public_id,
                kind,
                category,
                brand,
                normalize_identity(brand),
                model,
                normalize_identity(model),
                title,
                clean_text(series, 160) or None,
                clean_text(status, 24) or None,
                release_year,
                end_sale_year,
                end_support_year,
                last_verified,
                source_url,
                len(source_urls),
                alias_json,
                spec_json,
                completeness,
                self.stale(last_verified),
                category_note,
                dataset,
            ),
        )
        device_id = int(cursor.lastrowid)
        self.device_ids[public_id] = device_id

        extra = self.search_extra(kind, category, spec, aliases)
        cursor.execute(
            "INSERT INTO device_fts(rowid,title,brand,model,aliases,category,extra) VALUES (?,?,?,?,?,?,?)",
            (
                device_id,
                title,
                brand,
                model,
                " ".join(aliases),
                category.replace("_", " "),
                extra,
            ),
        )
        self.counts[kind] += 1
        self.counts[f"category:{kind}:{category}"] += 1
        return device_id

    @staticmethod
    def search_extra(kind: str, category: str, spec: dict, aliases: list[str]) -> str:
        parts: list[str] = [category.replace("_", " "), *aliases[:6]]
        if kind == "camera":
            if "res" in spec:
                row = spec["res"]
                if len(row) >= 1 and row[0] is not None:
                    parts.append(f"{row[0]}mp megapixel")
                if len(row) >= 4 and row[3]:
                    parts.append(str(row[3]))
            parts.extend(str(v) for v in spec.get("conn", []))
            parts.extend(str(v) for v in spec.get("psrc", []))
            parts.extend(str(v) for v in spec.get("proto", []))
            if "ip" in spec:
                parts.append(str(spec["ip"]))
            if "night" in spec and spec["night"].get("t"):
                parts.append(f"{spec['night']['t']} night vision")
            parts.extend(str(v) for v in spec.get("features", [])[:5])
        elif kind == "recorder":
            if "ch" in spec:
                row = spec["ch"]
                for key in ("ip", "analog", "total"):
                    if row.get(key) is not None:
                        parts.append(f"{row[key]} {key} channels")
            if "poe" in spec:
                parts.append(f"poe {spec['poe'].get('ports', '')} ports")
            parts.extend(str(v) for v in spec.get("proto", []))
            parts.extend(str(v) for v in spec.get("features", [])[:4])
        else:
            if spec.get("eth"):
                parts.append(f"{spec['eth']} ethernet ports")
            if spec.get("wifi_n"):
                parts.append("wifi wireless access point")
            if spec.get("poe"):
                parts.append(f"poe pse {spec['poe'].get('pse', 0)} pd {spec['poe'].get('pd', 0)}")
            if spec.get("desc"):
                parts.append(str(spec["desc"]))
            if spec.get("part"):
                parts.append(str(spec["part"]))
            for port in spec.get("ports", [])[:4]:
                parts.append(str(port.get("t", "")))
        return " ".join(part for part in parts if part)

    # -- cameras ------------------------------------------------------------
    def add_camera(self, record: dict) -> None:
        source_id = clean_text(record.get("id"), 160)
        public_id = f"camera:{source_id}"
        brand = clean_text(record.get("brand"), 160)
        model = clean_text(record.get("model"), 240)
        if not source_id or not brand or not model:
            self.hold("schema_invalid", public_id)
            return
        camera_type = record.get("type")
        if camera_type not in CAMERA_TYPES:
            self.hold("schema_invalid", public_id)
            return
        if RECORDER_LIKE_RE.search(f"{source_id} {model}"):
            self.hold("classification_review", public_id)
            return
        urls, source_error = self.sources_for(record)
        if source_error:
            self.hold("source_invalid", public_id)
            return
        if not urls:
            self.hold("source_missing", public_id)
            return
        spec = camera_spec(record)
        features = spec.get("features") or []
        if len(features) < len(record.get("features") or []):
            self.withheld["feature_text_dropped"] += len(record.get("features") or []) - len(features)
        aliases = clean_string_list(record.get("aliases"), 16, 240)
        self.insert_device(
            public_id=public_id,
            kind="camera",
            category=camera_type,
            brand=brand,
            model=model,
            title=display_title(brand, model),
            spec=spec,
            source_urls=urls,
            aliases=aliases,
            last_verified=clean_text(record.get("last_verified"), 24) or None,
            series=record.get("generation"),
            status=record.get("status"),
            release_year=record.get("release_year") if isinstance(record.get("release_year"), int) else None,
            end_sale_year=record.get("end_of_sale_year") if isinstance(record.get("end_of_sale_year"), int) else None,
            end_support_year=record.get("end_of_support_year") if isinstance(record.get("end_of_support_year"), int) else None,
            completeness=completeness_camera(spec),
            category_note=None,
            dataset="ch-bas",
        )
        self.camera_ids.add(public_id)

        for recorder_id in (record.get("storage") or {}).get("compatible_recorders") or []:
            if not isinstance(recorder_id, str):
                continue
            self.compat_rows.append(
                (
                    public_id,
                    f"recorder:{clean_text(recorder_id, 160)}",
                    "camera-to-recorder",
                    "source_claim",
                    "Listed by the camera maker/source; not independently verified.",
                )
            )

    # -- recorders ----------------------------------------------------------
    def add_recorder(self, record: dict) -> None:
        source_id = clean_text(record.get("id"), 160)
        public_id = f"recorder:{source_id}"
        brand = clean_text(record.get("brand"), 160)
        model = clean_text(record.get("model"), 240)
        if not source_id or not brand or not model:
            self.hold("schema_invalid", public_id)
            return
        urls, source_error = self.sources_for(record)
        if source_error:
            self.hold("source_invalid", public_id)
            return
        if not urls:
            self.hold("source_missing", public_id)
            return
        kind_raw = clean_text(record.get("kind"), 24).lower()
        kind = "nvr" if kind_raw == "nvr" else "dvr" if kind_raw == "dvr" else "hybrid" if kind_raw == "hybrid" else "recorder"
        spec = recorder_spec(record)
        features = spec.get("features") or []
        if len(features) < len(record.get("features") or []):
            self.withheld["feature_text_dropped"] += len(record.get("features") or []) - len(features)
        aliases = clean_string_list(record.get("aliases"), 16, 240)
        self.insert_device(
            public_id=public_id,
            kind="recorder",
            category=kind,
            brand=brand,
            model=model,
            title=display_title(brand, model),
            spec=spec,
            source_urls=urls,
            aliases=aliases,
            last_verified=clean_text(record.get("last_verified"), 24) or None,
            series=record.get("series"),
            status=record.get("status"),
            release_year=record.get("release_year") if isinstance(record.get("release_year"), int) else None,
            end_sale_year=None,
            end_support_year=None,
            completeness=completeness_recorder(spec),
            category_note=None,
            dataset="ch-bas",
        )
        self.recorder_ids.add(public_id)

        for camera_id in (record.get("compatible_cameras") or [])[:100]:
            if not isinstance(camera_id, str):
                continue
            self.compat_rows.append(
                (
                    public_id,
                    f"camera:{clean_text(camera_id, 160)}",
                    "recorder-to-camera",
                    "source_claim",
                    "Listed by the recorder maker/source; not independently verified.",
                )
            )

    # -- network ------------------------------------------------------------
    def add_netbox(self, record: dict, relative_path: str) -> None:
        slug = clean_text(record.get("slug"), 180) or normalize_identity(
            f"{record.get('manufacturer')} {record.get('model')}"
        )
        public_id = f"netbox:{slug}"
        if public_id in self.netbox_ids:
            public_id = f"{public_id}-{len(self.netbox_ids)}"
        brand = clean_text(record.get("manufacturer"), 160)
        model = clean_text(record.get("model"), 240)
        if not brand or not model:
            self.hold("schema_invalid", public_id)
            return
        category, note = netbox_category(record)
        if not category:
            self.withheld[note] += 1
            return
        spec = netbox_spec(record)
        source_url = f"{NETBOX_REPO}/blob/{NETBOX_COMMIT}/device-types/{urllib.parse.quote(relative_path)}"
        device_id = self.insert_device(
            public_id=public_id,
            kind="network",
            category=category,
            brand=brand,
            model=model,
            title=display_title(brand, model),
            spec=spec,
            source_urls=[source_url],
            aliases=[],
            last_verified=NETBOX_COMMIT_DATE,
            series=None,
            status=None,
            release_year=None,
            end_sale_year=None,
            end_support_year=None,
            completeness=completeness_network(spec),
            category_note=note,
            dataset="netbox",
        )
        self.netbox_ids.add(public_id)
        for kind, url in extract_urls(record):
            self.link_rows.append((device_id, kind, "Official documentation", url))

    # -- compatibility and links -------------------------------------------
    def flush_compat(self) -> None:
        seen: set[tuple[int, str, str]] = set()
        for (
            source_public_id,
            target_public_id,
            direction,
            state,
            note,
        ) in self.compat_rows:
            source_id = self.device_ids.get(source_public_id)
            if source_id is None:
                continue
            target_id = self.device_ids.get(target_public_id)
            label = target_public_id
            if target_id is not None:
                target = self.cursor.execute(
                    "SELECT title FROM device WHERE id=?", (target_id,)
                ).fetchone()
                label = target[0] if target else target_public_id
            key = (source_id, label, direction)
            if key in seen:
                continue
            seen.add(key)
            self.cursor.execute(
                """
                INSERT INTO device_compat
                  (device_id, target_device_id, target_label, direction, state, note)
                VALUES (?,?,?,?,?,?)
                """,
                (source_id, target_id, label, direction, state, note),
            )

    def flush_links(self) -> None:
        seen: set[tuple[int, str]] = set()
        for device_id, kind, title, url in self.link_rows:
            key = (device_id, url)
            if key in seen:
                continue
            seen.add(key)
            self.cursor.execute(
                "INSERT OR IGNORE INTO device_link (device_id,kind,title,url) VALUES (?,?,?,?)",
                (device_id, kind, title, url),
            )

    # -- guides -------------------------------------------------------------
    def add_guides(self) -> None:
        if not self.guides_path or not self.guides_path.exists():
            return
        data = json.loads(self.guides_path.read_text(encoding="utf-8"))
        for index, guide in enumerate(data):
            self.cursor.execute(
                """
                INSERT INTO guide (slug,category,title_en,title_am,body_en,body_am,sort)
                VALUES (?,?,?,?,?,?,?)
                """,
                (
                    guide["slug"],
                    guide.get("category", "field"),
                    guide["title_en"],
                    guide["title_am"],
                    guide["body_en"],
                    guide["body_am"],
                    int(guide.get("sort", index * 10)),
                ),
            )

    # -- facets and meta ----------------------------------------------------
    def add_facets(self) -> None:
        self.cursor.execute(
            """
            INSERT INTO brand_count (kind, brand, brand_norm, n)
            SELECT kind, MIN(brand), brand_norm, COUNT(*)
            FROM device
            GROUP BY kind, brand_norm
            ORDER BY kind, COUNT(*) DESC
            """
        )
        self.cursor.execute(
            """
            INSERT INTO category_count (kind, category, n)
            SELECT kind, category, COUNT(*)
            FROM device
            GROUP BY kind, category
            ORDER BY kind, COUNT(*) DESC
            """
        )

    def add_meta(self, inputs: dict) -> None:
        meta = {
            "schema_version": "2",
            "catalogue_version": CATALOGUE_VERSION,
            "parser_version": PARSER_VERSION,
            "spec_codec": SPEC_CODEC,
            "built_at": utc_now(),
            "device_count": str(sum(self.counts[k] for k in ("camera", "recorder", "network"))),
            "camera_count": str(self.counts["camera"]),
            "recorder_count": str(self.counts["recorder"]),
            "network_count": str(self.counts["network"]),
            "brand_count": str(
                self.cursor.execute("SELECT COUNT(DISTINCT brand_norm) FROM device").fetchone()[0]
            ),
            "ch_bas_tag": CH_BAS_TAG,
            "ch_bas_commit": CH_BAS_COMMIT,
            "ch_bas_release": CH_BAS_RELEASE,
            "netbox_commit": NETBOX_COMMIT,
            "netbox_commit_date": NETBOX_COMMIT_DATE,
            "netbox_repo": NETBOX_REPO,
            "source_camera_records": inputs.get("camera_records", "0"),
            "source_recorder_records": inputs.get("recorder_records", "0"),
            "source_netbox_files": inputs.get("netbox_files", "0"),
            "quarantine_json": compact(dict(self.quarantine)),
            "withheld_json": compact(dict(self.withheld)),
            "warning": (
                "Specifications are source claims, not field measurements. No credentials, "
                "prices or stock data are included. Compatibility rows are source claims only."
            ),
        }
        self.cursor.executemany(
            "INSERT INTO meta(key,value) VALUES (?,?)", [(k, v) for k, v in meta.items()]
        )

    def add_static_sources(self) -> None:
        sources = [
            (
                "ch-bas",
                "ch-bas CCTV Camera Database",
                CH_BAS_RELEASE,
                "CC0-1.0",
                "https://github.com/ch-bas/cctv-camera-database/blob/main/LICENSE",
                "Camera and recorder specification data from the ch-bas community database. "
                "CC0-1.0 dedication. Product names and trademarks remain with their owners.",
                1,
                "Bundled: camera and recorder specifications, record-level source links and last-verified dates.",
            ),
            (
                "netbox",
                "NetBox Device Type Library",
                f"{NETBOX_REPO}/tree/{NETBOX_COMMIT}",
                "CC0-1.0",
                f"{NETBOX_REPO}/blob/{NETBOX_COMMIT}/LICENSE",
                "Network device type definitions from the NetBox community library. "
                "CC0-1.0 dedication. Product names and trademarks remain with their owners.",
                1,
                "Bundled: network device interfaces, PoE roles, rack height and official links. "
                "Classification was inferred conservatively from model, description and interfaces.",
            ),
            (
                "onvif",
                "ONVIF Conformant Products",
                "https://www.onvif.org/conformant-products/",
                "All rights reserved",
                "https://www.onvif.org/",
                "ONVIF conformance database. Link only; no ONVIF data is bundled.",
                0,
                "Not bundled: use the official ONVIF page to check profile conformance. "
                "ONVIF profile support is not proof of specific recorder compatibility.",
            ),
            (
                "openwrt-toh",
                "OpenWrt Table of Hardware",
                "https://openwrt.org/toh/start",
                "CC-BY-SA 4.0 (wiki content, pending confirmation)",
                "https://openwrt.org/about/",
                "OpenWrt wiki hardware data. Link only in this release.",
                0,
                "Not bundled: installation notes and images are incomplete for many devices.",
            ),
            (
                "portspec",
                "portspec hardware database",
                "https://portspec.org/",
                "No explicit reuse licence found",
                None,
                "Port and PoE data. Link only; no records are bundled.",
                0,
                "Not bundled: reuse permission is not established.",
            ),
            (
                "devicecode",
                "DeviceCode / TechInfoDepot",
                "https://devicecode.org/",
                "CC-BY-SA 3.0 / 4.0 (mixed wiki sources)",
                "https://devicecode.org/",
                "Wiki hardware data. Link only in this release.",
                0,
                "Not bundled: attribution history and data quality need review.",
            ),
        ]
        self.cursor.executemany(
            """
            INSERT INTO source (key,title,url,licence,licence_url,attribution,bundled,note)
            VALUES (?,?,?,?,?,?,?,?)
            """,
            sources,
        )

    # -- build --------------------------------------------------------------
    def build(self, cameras: list[dict], nvrs: list[dict], netbox_dir: Path | None) -> None:
        self.out.parent.mkdir(parents=True, exist_ok=True)
        if self.out.exists():
            self.out.unlink()
        self.conn = sqlite3.connect(self.out)
        self.conn.executescript(SCHEMA.read_text(encoding="utf-8"))
        self.cursor = self.conn.cursor()
        self.add_static_sources()

        # Identity conflicts are held as a group before any insert.
        groups: dict[str, list[dict]] = defaultdict(list)
        for record in cameras:
            key = normalize_identity(f"{record.get('brand')} {record.get('model')}")
            groups[key].append(record)
        conflict_ids = {
            clean_text(record.get("id"), 160)
            for records in groups.values()
            if len(records) > 1
            for record in records
        }

        for record in cameras:
            if clean_text(record.get("id"), 160) in conflict_ids:
                self.hold("identity_conflict", f"camera:{record.get('id')}")
                continue
            self.add_camera(record)
        for record in nvrs:
            self.add_recorder(record)

        netbox_files = 0
        if netbox_dir:
            loader = getattr(yaml, "CSafeLoader", yaml.SafeLoader)
            for path in sorted(netbox_dir.glob("device-types/*/*.yaml")):
                netbox_files += 1
                try:
                    record = yaml.load(path.read_text(encoding="utf-8"), Loader=loader)
                except Exception:
                    self.hold("schema_invalid", f"netbox:{path.stem}")
                    continue
                if not isinstance(record, dict):
                    self.hold("schema_invalid", f"netbox:{path.stem}")
                    continue
                relative = path.relative_to(netbox_dir / "device-types").as_posix()
                self.add_netbox(record, relative)

        self.flush_compat()
        self.flush_links()
        self.add_guides()
        self.add_facets()
        self.add_meta(
            {
                "camera_records": len(cameras),
                "recorder_records": len(nvrs),
                "netbox_files": netbox_files,
            }
        )
        self.conn.commit()

        # Fill compatibility target ids after all devices exist (done in flush).
        self.cursor.execute("PRAGMA optimize")
        self.conn.commit()
        self.conn.execute("VACUUM")
        self.conn.commit()
        # The version manifest must reflect the final, vacuumed file size.
        self.write_version_file()
        self.conn.close()

        if self.web_out:
            self.write_web_sample()

    # -- version manifest ---------------------------------------------------
    def write_version_file(self) -> None:
        if not self.version_out:
            return
        payload = {
            "catalogue_version": CATALOGUE_VERSION,
            "spec_codec": SPEC_CODEC,
            "built_at": self.cursor.execute(
                "SELECT value FROM meta WHERE key='built_at'"
            ).fetchone()[0],
            "counts": {
                "camera": self.counts["camera"],
                "recorder": self.counts["recorder"],
                "network": self.counts["network"],
                "total": self.counts["camera"] + self.counts["recorder"] + self.counts["network"],
            },
            "device_count": sum(self.counts[k] for k in ("camera", "recorder", "network")),
            "db_bytes": self.out.stat().st_size,
        }
        self.version_out.write_text(
            json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8"
        )

    # -- web sample ---------------------------------------------------------
    def write_web_sample(self) -> None:
        conn = sqlite3.connect(self.out)
        conn.row_factory = sqlite3.Row
        meta = {row["key"]: row["value"] for row in conn.execute("SELECT key,value FROM meta")}
        guides = [
            dict(row)
            for row in conn.execute(
                "SELECT slug,category,title_en,title_am,body_en,body_am,sort FROM guide ORDER BY sort"
            )
        ]
        sources = [
            dict(row)
            for row in conn.execute(
                "SELECT key,title,url,licence,licence_url,attribution,bundled,note FROM source ORDER BY bundled DESC, title"
            )
        ]
        selected: list[int] = []
        for kind, per_brand, brands in (
            ("camera", 10, 24),
            ("recorder", 6, 16),
            ("network", 8, 20),
        ):
            brand_rows = conn.execute(
                "SELECT brand_norm FROM brand_count WHERE kind=? ORDER BY n DESC LIMIT ?",
                (kind, brands),
            ).fetchall()
            for brand_row in brand_rows:
                rows = conn.execute(
                    "SELECT id FROM device WHERE kind=? AND brand_norm=? ORDER BY completeness DESC, model LIMIT ?",
                    (kind, brand_row[0], per_brand),
                ).fetchall()
                selected.extend(row[0] for row in rows)
        # Deduplicate while keeping order.
        selected = list(dict.fromkeys(selected))
        devices = []
        for device_id in selected:
            row = conn.execute("SELECT * FROM device WHERE id=?", (device_id,)).fetchone()
            if not row:
                continue
            item = dict(row)
            item["spec"] = decode_spec(item["kind"], json.loads(item.pop("spec_json")))
            item["aliases"] = json.loads(item.pop("alias_json"))
            item["sources"] = [item["source_url"]] if item.get("source_url") else []
            item["links"] = [
                dict(link)
                for link in conn.execute(
                    "SELECT title,url FROM device_link WHERE device_id=?", (device_id,)
                )
            ]
            item["compat"] = [
                dict(link)
                for link in conn.execute(
                    "SELECT target_label,direction,state,note FROM device_compat WHERE device_id=?",
                    (device_id,),
                )
            ]
            for key in ("id", "date"):
                item.pop(key, None)
            devices.append(item)
        payload = {
            "meta": meta,
            "counts": {
                "camera": int(meta.get("camera_count", 0)),
                "recorder": int(meta.get("recorder_count", 0)),
                "network": int(meta.get("network_count", 0)),
            },
            "sources": sources,
            "guides": guides,
            "devices": devices,
            "sample_note": (
                "Browser preview: a representative sample of the full offline catalogue. "
                "The Android build contains every published device."
            ),
        }
        self.web_out.parent.mkdir(parents=True, exist_ok=True)
        self.web_out.write_text(
            json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
        conn.close()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cameras", type=Path, required=True)
    parser.add_argument("--nvrs", type=Path, required=True)
    parser.add_argument("--netbox", type=Path, default=None)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--web-out", type=Path, default=None)
    parser.add_argument("--version-out", type=Path, default=None)
    parser.add_argument("--guides", type=Path, default=GUIDES)
    parser.add_argument("--report", type=Path, default=None)
    parser.add_argument("--no-verify", action="store_true")
    args = parser.parse_args()

    for path in (args.cameras, args.nvrs):
        if not path.exists():
            print(f"missing input: {path}", file=sys.stderr)
            return 2

    if not args.no_verify:
        checks = [(args.cameras, CAMERA_SHA), (args.nvrs, NVR_SHA)]
        for path, expected in checks:
            actual = file_sha256(path)
            if actual != expected:
                print(f"digest mismatch for {path.name}: {actual} != {expected}", file=sys.stderr)
                return 3
            print(f"verified {path.name} sha256 {actual}")

    cameras = json.loads(args.cameras.read_text(encoding="utf-8"))
    nvrs = json.loads(args.nvrs.read_text(encoding="utf-8"))
    if not isinstance(cameras, list) or not isinstance(nvrs, list):
        print("camera and recorder roots must be arrays", file=sys.stderr)
        return 4
    if len(cameras) != 30218 or len(nvrs) != 4544:
        print(
            f"unexpected record counts: cameras={len(cameras)} nvrs={len(nvrs)}",
            file=sys.stderr,
        )
        return 5

    version_out = args.version_out or args.out.with_name("catalogue.version.json")
    builder = Builder(args.out, args.web_out, version_out, args.guides)
    builder.build(cameras, nvrs, args.netbox)

    size = args.out.stat().st_size
    report = {
        "generated_at": utc_now(),
        "catalogue_version": CATALOGUE_VERSION,
        "inputs": {
            "cameras": str(args.cameras),
            "cameras_sha256": CAMERA_SHA,
            "nvrs": str(args.nvrs),
            "nvrs_sha256": NVR_SHA,
            "netbox": str(args.netbox) if args.netbox else None,
            "netbox_commit": NETBOX_COMMIT,
        },
        "counts": {
            "camera": builder.counts["camera"],
            "recorder": builder.counts["recorder"],
            "network": builder.counts["network"],
            "total": builder.counts["camera"] + builder.counts["recorder"] + builder.counts["network"],
        },
        "quarantine": dict(builder.quarantine),
        "quarantine_ids": dict(builder.quarantine_ids),
        "withheld": dict(builder.withheld),
        "compat_rows": len(builder.compat_rows),
        "link_rows": len(builder.link_rows),
        "db_bytes": size,
        "spec_json_bytes": builder.spec_bytes,
        "feature_json_bytes": builder.feature_bytes,
    }
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report["counts"], ensure_ascii=False))
    print(f"quarantine={dict(builder.quarantine)}")
    print(f"withheld_top={builder.withheld.most_common(8)}")
    print(f"db={size / 1024 / 1024:.2f} MB spec_json={builder.spec_bytes / 1024 / 1024:.2f} MB")
    if args.web_out and args.web_out.exists():
        print(f"web_sample={args.web_out.stat().st_size / 1024 / 1024:.2f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
