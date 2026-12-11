import sampleJson from '../../assets/catalogue/catalogue.web.json';
import { parseQuery, rankDevices, type RankableDevice } from './search';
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

interface WebDevice {
  public_id: string;
  kind: DeviceKind;
  category: string;
  brand: string;
  brand_norm: string;
  model: string;
  model_norm: string;
  title: string;
  series: string | null;
  status: DeviceStatus | null;
  release_year: number | null;
  end_sale_year: number | null;
  end_support_year: number | null;
  last_verified: string | null;
  source_url: string | null;
  source_count: number;
  completeness: number;
  stale: number;
  category_note: string | null;
  dataset: string;
  spec: Record<string, unknown>;
  aliases: string[];
  sources: string[];
  links: { title: string; url: string }[];
  compat: {
    target_label: string;
    direction: string;
    state: CompatibilityRow['state'];
    note: string;
  }[];
}

interface WebGuide extends GuideSummary {
  title_en: string;
  title_am: string;
  body_en: string;
  body_am: string;
}

interface WebSource {
  key: string;
  title: string;
  url: string;
  licence: string;
  licence_url: string | null;
  attribution: string;
  bundled: number;
  note: string;
}

interface WebSample {
  meta: Record<string, string>;
  counts: { camera: number; recorder: number; network: number };
  sources: WebSource[];
  guides: WebGuide[];
  devices: WebDevice[];
  sample_note: string;
}

const sample = sampleJson as unknown as WebSample;

const devices: (WebDevice & { id: number })[] = sample.devices.map((device, index) => ({
  ...device,
  id: index + 1,
}));

const byPublicId = new Map(devices.map(device => [device.public_id, device]));

function toSummary(device: WebDevice & { id: number }): DeviceSummary {
  return {
    id: device.id,
    publicId: device.public_id,
    kind: device.kind,
    category: device.category,
    brand: device.brand,
    brandNorm: device.brand_norm,
    model: device.model,
    modelNorm: device.model_norm,
    title: device.title,
    series: device.series,
    status: device.status,
    releaseYear: device.release_year,
    endSaleYear: device.end_sale_year,
    endSupportYear: device.end_support_year,
    lastVerified: device.last_verified,
    sourceUrl: device.source_url,
    sourceCount: device.source_count,
    completeness: device.completeness,
    stale: device.stale === 1,
    categoryNote: device.category_note,
    dataset: device.dataset,
  };
}

function toRankable(device: WebDevice & { id: number }): RankableDevice {
  return { ...toSummary(device), aliases: device.aliases };
}

function parseJsonObject(value: string | undefined): Record<string, unknown> {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function parseCount(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export class WebCatalogueStore {
  async initialize(): Promise<void> {
    // The browser sample is loaded with the bundle.
  }

  async meta(): Promise<CatalogueMeta> {
    return {
      version: sample.meta.catalogue_version ?? '',
      specCodec: sample.meta.spec_codec ?? '',
      builtAt: sample.meta.built_at ?? '',
      counts: {
        camera: sample.counts.camera,
        recorder: sample.counts.recorder,
        network: sample.counts.network,
        total: sample.counts.camera + sample.counts.recorder + sample.counts.network,
      },
      brandCount: parseCount(sample.meta.brand_count),
      schemaVersion: sample.meta.schema_version ?? '',
      parserVersion: sample.meta.parser_version ?? '',
      sourceCameraRecords: parseCount(sample.meta.source_camera_records),
      sourceRecorderRecords: parseCount(sample.meta.source_recorder_records),
      sourceNetboxFiles: parseCount(sample.meta.source_netbox_files),
      quarantine: {
        classification_review: parseCount(
          parseJsonObject(sample.meta.quarantine_json).classification_review,
        ),
        source_missing: parseCount(parseJsonObject(sample.meta.quarantine_json).source_missing),
        identity_conflict: parseCount(
          parseJsonObject(sample.meta.quarantine_json).identity_conflict,
        ),
      },
      withheld: Object.fromEntries(
        Object.entries(parseJsonObject(sample.meta.withheld_json)).map(([key, value]) => [
          key,
          parseCount(value),
        ]),
      ),
      warning: sample.meta.warning ?? '',
      sample: true,
      sampleDeviceCount: devices.length,
    };
  }

  async guides(): Promise<GuideSummary[]> {
    return sample.guides
      .slice()
      .sort((left, right) => left.sort - right.sort)
      .map(guide => ({
        slug: guide.slug,
        category: guide.category,
        titleEn: guide.title_en,
        titleAm: guide.title_am,
        sort: guide.sort,
      }));
  }

  async guide(slug: string): Promise<Guide | null> {
    const guide = sample.guides.find(item => item.slug === slug);
    if (!guide) return null;
    return {
      slug: guide.slug,
      category: guide.category,
      titleEn: guide.title_en,
      titleAm: guide.title_am,
      bodyEn: guide.body_en,
      bodyAm: guide.body_am,
      sort: guide.sort,
    };
  }

  async sources(): Promise<SourceRecord[]> {
    return sample.sources.map((source, index) => ({
      id: index + 1,
      key: source.key,
      title: source.title,
      url: source.url,
      licence: source.licence,
      licenceUrl: source.licence_url,
      attribution: source.attribution,
      bundled: source.bundled === 1,
      note: source.note,
    }));
  }

  async search(rawQuery: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const query = parseQuery(rawQuery);
    if (!query.normalized) return [];
    const candidates = devices.filter(
      device =>
        (!options.kind || device.kind === options.kind) &&
        (!options.category || device.category === options.category),
    );
    return rankDevices(query, candidates.map(toRankable), options.limit ?? 60);
  }

  async browse(options: BrowseOptions): Promise<BrowseResult> {
    const limit = Math.max(1, Math.min(options.limit ?? 40, 120));
    const offset = Math.max(0, options.offset ?? 0);
    const filtered = devices
      .filter(
        device =>
          device.kind === options.kind &&
          (!options.category || device.category === options.category) &&
          (!options.brand || device.brand_norm === options.brand),
      )
      .sort(
        (left, right) =>
          right.completeness - left.completeness ||
          left.brand_norm.localeCompare(right.brand_norm) ||
          left.model_norm.localeCompare(right.model_norm),
      );
    const items = filtered.slice(offset, offset + limit).map(toSummary);
    return {
      items,
      total: filtered.length,
      hasMore: offset + items.length < filtered.length,
    };
  }

  async brands(kind: DeviceKind, category?: string, limit = 20): Promise<BrandCount[]> {
    const counts = new Map<string, BrandCount>();
    for (const device of devices) {
      if (device.kind !== kind) continue;
      if (category && device.category !== category) continue;
      const existing = counts.get(device.brand_norm);
      if (existing) existing.count += 1;
      else counts.set(device.brand_norm, {
        brand: device.brand,
        brandNorm: device.brand_norm,
        count: 1,
      });
    }
    return [...counts.values()]
      .sort((left, right) => right.count - left.count || left.brand.localeCompare(right.brand))
      .slice(0, limit);
  }

  async categories(kind: DeviceKind): Promise<CategoryCount[]> {
    const counts = new Map<string, number>();
    for (const device of devices) {
      if (device.kind !== kind) continue;
      counts.set(device.category, (counts.get(device.category) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((left, right) => right.count - left.count || left.category.localeCompare(right.category));
  }

  async getDevice(publicId: string): Promise<DeviceDetail | null> {
    const device = byPublicId.get(publicId);
    if (!device) return null;
    const links: DeviceLink[] = device.links.map(link => ({
      kind: 'Official link',
      title: link.title,
      url: link.url,
    }));
    const compatibility: CompatibilityRow[] = device.compat.map(item => ({
      targetDeviceId: null,
      targetLabel: item.target_label,
      direction: item.direction,
      state: item.state,
      note: item.note,
    }));
    return {
      ...toSummary(device),
      aliases: device.aliases,
      specs: device.spec,
      links,
      compatibility,
    };
  }

  async getDevices(publicIds: string[]): Promise<DeviceSummary[]> {
    return publicIds
      .map(publicId => byPublicId.get(publicId))
      .filter((device): device is WebDevice & { id: number } => Boolean(device))
      .map(toSummary);
  }

  async close(): Promise<void> {
    // Nothing to close.
  }
}

export function createCatalogueStore(): WebCatalogueStore {
  return new WebCatalogueStore();
}
