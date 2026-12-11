-- Offline device catalogue for the CCTV Technician Assistant.
-- This database is built by tools/catalogue/build_catalogue.py and bundled read-only.
-- User state (saved devices, recents, private price book) lives in app storage, never here.

PRAGMA page_size = 4096;
PRAGMA journal_mode = OFF;
PRAGMA synchronous = OFF;
PRAGMA locking_mode = EXCLUSIVE;
PRAGMA foreign_keys = OFF;

CREATE TABLE meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE source (
  id INTEGER PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  licence TEXT NOT NULL,
  licence_url TEXT,
  attribution TEXT NOT NULL,
  bundled INTEGER NOT NULL DEFAULT 1,
  note TEXT
);

CREATE TABLE device (
  id INTEGER PRIMARY KEY,
  public_id TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  category TEXT NOT NULL,
  brand TEXT NOT NULL,
  brand_norm TEXT NOT NULL,
  model TEXT NOT NULL,
  model_norm TEXT NOT NULL,
  title TEXT NOT NULL,
  series TEXT,
  status TEXT,
  release_year INTEGER,
  end_sale_year INTEGER,
  end_support_year INTEGER,
  last_verified TEXT,
  source_url TEXT,
  source_count INTEGER NOT NULL DEFAULT 0,
  alias_json TEXT NOT NULL DEFAULT '[]',
  spec_json TEXT NOT NULL DEFAULT '{}',
  completeness INTEGER NOT NULL DEFAULT 0,
  stale INTEGER NOT NULL DEFAULT 0,
  category_note TEXT,
  dataset TEXT NOT NULL
);

CREATE TABLE device_link (
  device_id INTEGER NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  PRIMARY KEY (device_id, url)
) WITHOUT ROWID;

CREATE TABLE device_compat (
  id INTEGER PRIMARY KEY,
  device_id INTEGER NOT NULL,
  target_device_id INTEGER,
  target_label TEXT NOT NULL,
  direction TEXT NOT NULL,
  state TEXT NOT NULL,
  note TEXT NOT NULL
);

CREATE TABLE brand_count (
  kind TEXT NOT NULL,
  brand TEXT NOT NULL,
  brand_norm TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (kind, brand_norm)
) WITHOUT ROWID;

CREATE TABLE category_count (
  kind TEXT NOT NULL,
  category TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (kind, category)
) WITHOUT ROWID;

CREATE TABLE guide (
  slug TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_am TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_am TEXT NOT NULL,
  sort INTEGER NOT NULL
) WITHOUT ROWID;

CREATE INDEX device_kind_category ON device(kind, category, brand_norm, model_norm);
CREATE INDEX device_brand ON device(brand_norm, model_norm);

-- Contentless index: one row per device, keyed by device.id. Search text is not stored twice.
CREATE VIRTUAL TABLE device_fts USING fts5(
  title,
  brand,
  model,
  aliases,
  category,
  extra,
  content='',
  detail=none,
  tokenize='unicode61 remove_diacritics 2'
);
