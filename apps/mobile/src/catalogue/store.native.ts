import AsyncStorage from '@react-native-async-storage/async-storage';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system';
import { openDatabase, type SQLiteDatabase, type SQLStatementArg } from 'expo-sqlite';

import versionJson from '../../assets/catalogue/catalogue.version.json';
import { DB_VERSION_KEY, CATALOGUE_DB_NAME } from './constants';
import { parseQuery, rankDevices, type RankableDevice } from './search';
import { decodeSpec, isSpecCodecSupported } from './spec';
import type {
  BrowseOptions,
  BrowseResult,
  BrandCount,
  CatalogueMeta,
  CategoryCount,
  CompatibilityRow,
  DeviceDetail,
  DeviceKind,
  DeviceLink,
  DeviceStatus,
  DeviceSummary,
  Guide,
  GuideSummary,
  SearchOptions,
  SearchResult,
  SourceRecord,
} from './types';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const DB_ASSET = require('../../assets/catalogue/catalogue.db') as number;

const DEVICE_COLUMNS = `
  d.id, d.public_id, d.kind, d.category, d.brand, d.brand_norm, d.model,
  d.model_norm, d.title, d.series, d.status, d.release_year, d.end_sale_year,
  d.end_support_year, d.last_verified, d.source_url, d.source_count,
  d.completeness, d.stale, d.category_note, d.dataset, d.alias_json
`;

type DbRow = Record<string, unknown>;

function asString(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

function asNullableString(value: unknown): string | null {
  const text = asString(value);
  return text ? text : null;
}

function asNumber(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function asNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function parseJson(value: unknown): unknown {
  if (typeof value !== 'string' || !value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function parseStringArray(value: unknown): string[] {
  const parsed = parseJson(value);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is string => typeof item === 'string');
}

function mapSummary(row: DbRow): DeviceSummary {
  return {
    id: asNumber(row.id),
    publicId: asString(row.public_id),
    kind: asString(row.kind) as DeviceKind,
    category: asString(row.category),
    brand: asString(row.brand),
    brandNorm: asString(row.brand_norm),
    model: asString(row.model),
    modelNorm: asString(row.model_norm),
    title: asString(row.title),
    series: asNullableString(row.series),
    status: (asNullableString(row.status) as DeviceStatus | null) ?? null,
    releaseYear: asNullableNumber(row.release_year),
    endSaleYear: asNullableNumber(row.end_sale_year),
    endSupportYear: asNullableNumber(row.end_support_year),
    lastVerified: asNullableString(row.last_verified),
    sourceUrl: asNullableString(row.source_url),
    sourceCount: asNumber(row.source_count),
    completeness: asNumber(row.completeness),
    stale: asNumber(row.stale) === 1,
    categoryNote: asNullableString(row.category_note),
    dataset: asString(row.dataset),
  };
}

function mapRankable(row: DbRow): RankableDevice {
  return { ...mapSummary(row), aliases: parseStringArray(row.alias_json) };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, character => `\\${character}`);
}

function countMeta(value: string | undefined): number {
  return asNumber(value);
}

export class NativeCatalogueStore {
  private db: SQLiteDatabase | null = null;

  private ready = false;

  async initialize(): Promise<void> {
    if (this.ready && this.db) return;

    const version = asString(versionJson.catalogue_version);
    if (!version) throw new Error('Catalogue version manifest is missing.');

    const documentDirectory = FileSystem.documentDirectory;
    if (!documentDirectory) throw new Error('Document directory is not available.');

    const sqliteDirectory = `${documentDirectory}SQLite/`;
    const databasePath = `${sqliteDirectory}${CATALOGUE_DB_NAME}`;

    await FileSystem.makeDirectoryAsync(sqliteDirectory, { intermediates: true });

    const marker = await AsyncStorage.getItem(DB_VERSION_KEY);
    const existing = await FileSystem.getInfoAsync(databasePath);

    if (marker !== version || !existing.exists) {
      if (existing.exists) {
        await FileSystem.deleteAsync(databasePath, { idempotent: true });
      }

      const asset = Asset.fromModule(DB_ASSET);
      await asset.downloadAsync();
      const source = asset.localUri ?? asset.uri;
      if (!source) throw new Error('The bundled catalogue could not be opened.');

      await FileSystem.copyAsync({ from: source, to: databasePath });
      await AsyncStorage.setItem(DB_VERSION_KEY, version);
    }

    this.db = openDatabase(CATALOGUE_DB_NAME);
    const meta = await this.meta();
    if (!isSpecCodecSupported(meta.specCodec)) {
      throw new Error(`Unsupported catalogue format: ${meta.specCodec || 'unknown'}.`);
    }
    this.ready = true;
  }

  private requireDb(): SQLiteDatabase {
    if (!this.db) throw new Error('Catalogue is not initialized.');
    return this.db;
  }

  private async query(sql: string, args: SQLStatementArg[] = []): Promise<DbRow[]> {
    const results = await this.requireDb().execAsync([{ sql, args }], true);
    const first = results[0];
    if (!first) return [];
    if ('error' in first) throw first.error;
    return first.rows as DbRow[];
  }

  async meta(): Promise<CatalogueMeta> {
    const rows = await this.query('SELECT key, value FROM meta');
    const values = new Map(rows.map(row => [asString(row.key), asString(row.value)]));

    const camera = countMeta(values.get('camera_count'));
    const recorder = countMeta(values.get('recorder_count'));
    const network = countMeta(values.get('network_count'));
    const total = countMeta(values.get('device_count')) || camera + recorder + network;

    const quarantine = parseJson(values.get('quarantine_json'));
    const withheld = parseJson(values.get('withheld_json'));

    return {
      version: values.get('catalogue_version') ?? '',
      specCodec: values.get('spec_codec') ?? '',
      builtAt: values.get('built_at') ?? '',
      counts: { camera, recorder, network, total },
      brandCount: countMeta(values.get('brand_count')),
      schemaVersion: values.get('schema_version') ?? '',
      parserVersion: values.get('parser_version') ?? '',
      sourceCameraRecords: countMeta(values.get('source_camera_records')),
      sourceRecorderRecords: countMeta(values.get('source_recorder_records')),
      sourceNetboxFiles: countMeta(values.get('source_netbox_files')),
      quarantine: {
        classification_review: asNumber(
          quarantine && typeof quarantine === 'object'
            ? (quarantine as Record<string, unknown>).classification_review
            : 0,
        ),
        source_missing: asNumber(
          quarantine && typeof quarantine === 'object'
            ? (quarantine as Record<string, unknown>).source_missing
            : 0,
        ),
        identity_conflict: asNumber(
          quarantine && typeof quarantine === 'object'
            ? (quarantine as Record<string, unknown>).identity_conflict
            : 0,
        ),
      },
      withheld:
        withheld && typeof withheld === 'object'
          ? Object.fromEntries(
              Object.entries(withheld as Record<string, unknown>).map(([key, value]) => [
                key,
                asNumber(value),
              ]),
            )
          : {},
      warning: values.get('warning') ?? '',
      sample: false,
    };
  }

  async guides(): Promise<GuideSummary[]> {
    const rows = await this.query(
      'SELECT slug, category, title_en, title_am, sort FROM guide ORDER BY sort',
    );
    return rows.map(row => ({
      slug: asString(row.slug),
      category: asString(row.category),
      titleEn: asString(row.title_en),
      titleAm: asString(row.title_am),
      sort: asNumber(row.sort),
    }));
  }

  async guide(slug: string): Promise<Guide | null> {
    const rows = await this.query(
      'SELECT slug, category, title_en, title_am, body_en, body_am, sort FROM guide WHERE slug = ?',
      [slug],
    );
    const row = rows[0];
    if (!row) return null;
    return {
      slug: asString(row.slug),
      category: asString(row.category),
      titleEn: asString(row.title_en),
      titleAm: asString(row.title_am),
      bodyEn: asString(row.body_en),
      bodyAm: asString(row.body_am),
      sort: asNumber(row.sort),
    };
  }

  async sources(): Promise<SourceRecord[]> {
    const rows = await this.query(
      `SELECT id, key, title, url, licence, licence_url, attribution, bundled, note
       FROM source ORDER BY id`,
    );
    return rows.map(row => ({
      id: asNumber(row.id),
      key: asString(row.key),
      title: asString(row.title),
      url: asString(row.url),
      licence: asString(row.licence),
      licenceUrl: asNullableString(row.licence_url),
      attribution: asString(row.attribution),
      bundled: asNumber(row.bundled) === 1,
      note: asString(row.note),
    }));
  }

  private filterSql(options: { kind?: DeviceKind; category?: string }): {
    sql: string;
    args: SQLStatementArg[];
  } {
    const clauses: string[] = [];
    const args: SQLStatementArg[] = [];
    if (options.kind) {
      clauses.push('d.kind = ?');
      args.push(options.kind);
    }
    if (options.category) {
      clauses.push('d.category = ?');
      args.push(options.category);
    }
    return { sql: clauses.length ? ` AND ${clauses.join(' AND ')}` : '', args };
  }

  async search(rawQuery: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const query = parseQuery(rawQuery);
    if (!query.normalized) return [];

    const limit = Math.max(1, Math.min(options.limit ?? 60, 120));
    const filter = this.filterSql(options);
    const rows: DbRow[] = [];

    const exact = await this.query(
      `SELECT ${DEVICE_COLUMNS} FROM device d
       WHERE (
         d.model_norm = ?
         OR REPLACE(REPLACE(REPLACE(d.model_norm, '-', ''), '/', ''), '.', '') = ?
       )${filter.sql}
       LIMIT 30`,
      [query.normalized, query.compact, ...filter.args],
    );
    rows.push(...exact);

    const modelPrefix = `${escapeLike(query.compact)}%`;
    const prefix = await this.query(
      `SELECT ${DEVICE_COLUMNS} FROM device d
       WHERE (
         d.model_norm LIKE ? ESCAPE '\\'
         OR REPLACE(REPLACE(REPLACE(d.model_norm, '-', ''), '/', ''), '.', '') LIKE ? ESCAPE '\\'
       )${filter.sql}
       ORDER BY d.completeness DESC
       LIMIT 50`,
      [`${escapeLike(query.tokens[0] ?? '')}%`, modelPrefix, ...filter.args],
    );
    rows.push(...prefix);

    const brand = await this.query(
      `SELECT ${DEVICE_COLUMNS} FROM device d
       WHERE (d.brand_norm = ? OR d.brand_norm LIKE ? ESCAPE '\\')${filter.sql}
       ORDER BY d.completeness DESC
       LIMIT 50`,
      [query.normalized, `${escapeLike(query.tokens[0] ?? '')}%`, ...filter.args],
    );
    rows.push(...brand);

    if (query.fts) {
      try {
        const fts = await this.query(
          `SELECT ${DEVICE_COLUMNS}
           FROM device_fts f JOIN device d ON d.id = f.rowid
           WHERE device_fts MATCH ?${filter.sql}
           LIMIT 160`,
          [query.fts, ...filter.args],
        );
        rows.push(...fts);
      } catch {
        // Some Android SQLite builds omit FTS5. Keep search usable with a
        // smaller, slower fallback instead of failing the whole screen.
        const token = query.tokens[0] ?? '';
        const like = `%${escapeLike(token)}%`;
        const fallback = await this.query(
          `SELECT ${DEVICE_COLUMNS} FROM device d
           WHERE (d.title LIKE ? ESCAPE '\\' OR d.brand LIKE ? ESCAPE '\\'
             OR d.model LIKE ? ESCAPE '\\' OR d.alias_json LIKE ? ESCAPE '\\')${filter.sql}
           LIMIT 160`,
          [like, like, like, like, ...filter.args],
        );
        rows.push(...fallback);
      }
    }

    const byPublicId = new Map<string, RankableDevice>();
    for (const row of rows) {
      const device = mapRankable(row);
      if (!byPublicId.has(device.publicId)) byPublicId.set(device.publicId, device);
    }

    return rankDevices(query, [...byPublicId.values()], limit);
  }

  async browse(options: BrowseOptions): Promise<BrowseResult> {
    const limit = Math.max(1, Math.min(options.limit ?? 40, 120));
    const offset = Math.max(0, options.offset ?? 0);
    const clauses = ['d.kind = ?'];
    const args: SQLStatementArg[] = [options.kind];
    if (options.category) {
      clauses.push('d.category = ?');
      args.push(options.category);
    }
    if (options.brand) {
      clauses.push('d.brand_norm = ?');
      args.push(options.brand);
    }
    const where = clauses.join(' AND ');

    const totalRows = await this.query(`SELECT COUNT(*) AS n FROM device d WHERE ${where}`, args);
    const total = asNumber(totalRows[0]?.n);
    const rows = await this.query(
      `SELECT ${DEVICE_COLUMNS} FROM device d
       WHERE ${where}
       ORDER BY d.completeness DESC, d.brand_norm ASC, d.model_norm ASC
       LIMIT ? OFFSET ?`,
      [...args, limit, offset],
    );
    const items = rows.map(mapSummary);
    return { items, total, hasMore: offset + items.length < total };
  }

  async brands(kind: DeviceKind, category?: string, limit = 20): Promise<BrandCount[]> {
    const args: SQLStatementArg[] = [kind];
    let categorySql = '';
    if (category) {
      categorySql = ' AND category = ?';
      args.push(category);
    }
    const rows = await this.query(
      `SELECT MIN(brand) AS brand, brand_norm, COUNT(*) AS n
       FROM device
       WHERE kind = ?${categorySql}
       GROUP BY brand_norm
       ORDER BY n DESC, brand ASC
       LIMIT ?`,
      [...args, Math.max(1, limit)],
    );
    return rows.map(row => ({
      brand: asString(row.brand),
      brandNorm: asString(row.brand_norm),
      count: asNumber(row.n),
    }));
  }

  async categories(kind: DeviceKind): Promise<CategoryCount[]> {
    const rows = await this.query(
      'SELECT category, n FROM category_count WHERE kind = ? ORDER BY n DESC, category ASC',
      [kind],
    );
    return rows.map(row => ({
      category: asString(row.category),
      count: asNumber(row.n),
    }));
  }

  async getDevice(publicId: string): Promise<DeviceDetail | null> {
    const rows = await this.query('SELECT * FROM device WHERE public_id = ?', [publicId]);
    const row = rows[0];
    if (!row) return null;

    const summary = mapSummary(row);
    const specs = decodeSpec(summary.kind, parseJson(row.spec_json));
    const aliasRows = await this.query(
      'SELECT kind, title, url FROM device_link WHERE device_id = ? ORDER BY title, url',
      [summary.id],
    );
    const compatibilityRows = await this.query(
      `SELECT target_device_id, target_label, direction, state, note
       FROM device_compat WHERE device_id = ? ORDER BY target_label`,
      [summary.id],
    );

    const links: DeviceLink[] = aliasRows.map(link => ({
      kind: asString(link.kind),
      title: asString(link.title),
      url: asString(link.url),
    }));
    const compatibility: CompatibilityRow[] = compatibilityRows.map(item => ({
      targetDeviceId: asNullableNumber(item.target_device_id),
      targetLabel: asString(item.target_label),
      direction: asString(item.direction),
      state: asString(item.state) as CompatibilityRow['state'],
      note: asString(item.note),
    }));

    return {
      ...summary,
      aliases: parseStringArray(row.alias_json),
      specs,
      links,
      compatibility,
    };
  }

  async getDevices(publicIds: string[]): Promise<DeviceSummary[]> {
    if (publicIds.length === 0) return [];
    const unique = [...new Set(publicIds)];
    const placeholders = unique.map(() => '?').join(', ');
    const rows = await this.query(
      `SELECT ${DEVICE_COLUMNS} FROM device d WHERE d.public_id IN (${placeholders})`,
      unique,
    );
    const byId = new Map(rows.map(row => [asString(row.public_id), mapSummary(row)]));
    return publicIds
      .map(publicId => byId.get(publicId))
      .filter((device): device is DeviceSummary => Boolean(device));
  }

  async close(): Promise<void> {
    if (!this.db) return;
    await this.db.closeAsync();
    this.db = null;
    this.ready = false;
  }
}

export function createCatalogueStore(): NativeCatalogueStore {
  return new NativeCatalogueStore();
}
