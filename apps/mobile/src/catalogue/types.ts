export type DeviceKind = 'camera' | 'recorder' | 'network';

export type DeviceStatus = 'available' | 'announced' | 'discontinued';

export type CompatibilityState =
  | 'source_claim'
  | 'documented_compatible'
  | 'likely_compatible_test_required'
  | 'known_limitation'
  | 'insufficient_data';

export interface CatalogueCounts {
  camera: number;
  recorder: number;
  network: number;
  total: number;
}

export interface CatalogueQuarantine {
  classification_review: number;
  source_missing: number;
  identity_conflict: number;
}

export interface CatalogueMeta {
  version: string;
  specCodec: string;
  builtAt: string;
  counts: CatalogueCounts;
  brandCount: number;
  schemaVersion: string;
  parserVersion: string;
  sourceCameraRecords: number;
  sourceRecorderRecords: number;
  sourceNetboxFiles: number;
  quarantine: CatalogueQuarantine;
  withheld: Record<string, number>;
  warning: string;
  sample: boolean;
  sampleDeviceCount?: number;
}

export interface DeviceSummary {
  id: number;
  publicId: string;
  kind: DeviceKind;
  category: string;
  brand: string;
  brandNorm: string;
  model: string;
  modelNorm: string;
  title: string;
  series: string | null;
  status: DeviceStatus | null;
  releaseYear: number | null;
  endSaleYear: number | null;
  endSupportYear: number | null;
  lastVerified: string | null;
  sourceUrl: string | null;
  sourceCount: number;
  completeness: number;
  stale: boolean;
  categoryNote: string | null;
  dataset: string;
}

export interface DeviceLink {
  kind: string;
  title: string;
  url: string;
}

export interface CompatibilityRow {
  targetDeviceId: number | null;
  targetLabel: string;
  direction: string;
  state: CompatibilityState;
  note: string;
}

export interface DeviceDetail extends DeviceSummary {
  aliases: string[];
  specs: Record<string, unknown>;
  links: DeviceLink[];
  compatibility: CompatibilityRow[];
}

export interface SearchResult extends DeviceSummary {
  score: number;
}

export interface SourceRecord {
  id: number;
  key: string;
  title: string;
  url: string;
  licence: string;
  licenceUrl: string | null;
  attribution: string;
  bundled: boolean;
  note: string;
}

export interface GuideSummary {
  slug: string;
  category: string;
  titleEn: string;
  titleAm: string;
  sort: number;
}

export interface Guide extends GuideSummary {
  bodyEn: string;
  bodyAm: string;
}

export interface BrandCount {
  brand: string;
  brandNorm: string;
  count: number;
}

export interface CategoryCount {
  category: string;
  count: number;
}

export interface SearchOptions {
  kind?: DeviceKind;
  category?: string;
  limit?: number;
}

export interface BrowseOptions {
  kind: DeviceKind;
  category?: string;
  brand?: string;
  limit?: number;
  offset?: number;
}

export interface BrowseResult {
  items: DeviceSummary[];
  total: number;
  hasMore: boolean;
}

export interface CatalogueStore {
  initialize(): Promise<void>;
  meta(): Promise<CatalogueMeta>;
  guides(): Promise<GuideSummary[]>;
  guide(slug: string): Promise<Guide | null>;
  sources(): Promise<SourceRecord[]>;
  search(query: string, options?: SearchOptions): Promise<SearchResult[]>;
  browse(options: BrowseOptions): Promise<BrowseResult>;
  brands(kind: DeviceKind, category?: string, limit?: number): Promise<BrandCount[]>;
  categories(kind: DeviceKind): Promise<CategoryCount[]>;
  getDevice(publicId: string): Promise<DeviceDetail | null>;
  getDevices(publicIds: string[]): Promise<DeviceSummary[]>;
  close(): Promise<void>;
}
