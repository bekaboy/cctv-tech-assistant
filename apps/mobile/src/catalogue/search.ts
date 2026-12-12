import type { DeviceKind, DeviceSummary, SearchResult } from './types';

const COMBINING_MARKS = /[\u0300-\u036f]/g;
const NON_WORD =
  /[^a-z0-9\u00c0-\u024f\u1e00-\u1eff\u1200-\u137f]+/gi;

export interface ParsedQuery {
  raw: string;
  normalized: string;
  compact: string;
  tokens: string[];
  fts: string | null;
}

export interface RankableDevice
  extends Pick<
    DeviceSummary,
    | 'id'
    | 'publicId'
    | 'kind'
    | 'category'
    | 'brand'
    | 'brandNorm'
    | 'model'
    | 'modelNorm'
    | 'title'
    | 'series'
    | 'status'
    | 'releaseYear'
    | 'endSaleYear'
    | 'endSupportYear'
    | 'lastVerified'
    | 'sourceUrl'
    | 'sourceCount'
    | 'completeness'
    | 'stale'
    | 'categoryNote'
    | 'dataset'
  > {
  aliases?: string[];
}

export function foldSearchText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(COMBINING_MARKS, '')
    .replace(NON_WORD, ' ')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function compactSearchText(value: string): string {
  return foldSearchText(value).replace(/ /g, '');
}

export function parseQuery(raw: string): ParsedQuery {
  const normalized = foldSearchText(raw);
  const tokens = normalized ? normalized.split(' ').filter(token => token.length > 0) : [];
  const fts = tokens.length
    ? tokens.map(token => `"${token.replace(/"/g, '')}"*`).join(' ')
    : null;
  return {
    raw,
    normalized,
    compact: normalized.replace(/ /g, ''),
    tokens,
    fts,
  };
}

interface SearchIntent {
  kind?: DeviceKind;
  categories?: string[];
}

/**
 * Broad words such as "poe" appear on cameras too. Intent only becomes a
 * category signal when the query contains a device-type word.
 */
export function searchIntent(tokens: string[]): SearchIntent {
  const set = new Set(tokens);
  const has = (...values: string[]) => values.every(value => set.has(value));

  if (has('nvr')) return { kind: 'recorder', categories: ['nvr'] };
  if (has('dvr')) return { kind: 'recorder', categories: ['dvr'] };
  if (has('xvr')) return { kind: 'recorder', categories: ['hybrid'] };
  if (has('hybrid') && has('recorder')) return { kind: 'recorder', categories: ['hybrid'] };
  if (has('recorder')) return { kind: 'recorder' };

  if (has('access', 'point') || has('wireless', 'ap') || has('wifi', 'ap')) {
    return { kind: 'network', categories: ['access_point'] };
  }
  if (has('accesspoint') || has('accesspoints')) {
    return { kind: 'network', categories: ['access_point'] };
  }
  if (has('poe', 'switch') || has('poe', 'switches')) {
    return { kind: 'network', categories: ['poe_switch', 'switch'] };
  }
  if (has('switch') || has('switches')) {
    return { kind: 'network', categories: ['switch', 'poe_switch'] };
  }
  if (has('router') || has('routers') || has('gateway') || has('firewall')) {
    return { kind: 'network', categories: ['router'] };
  }
  if (has('wireless')) return { kind: 'network', categories: ['wireless_device', 'access_point'] };

  if (has('bullet')) return { kind: 'camera', categories: ['bullet'] };
  if (has('dome')) return { kind: 'camera', categories: ['dome'] };
  if (has('turret')) return { kind: 'camera', categories: ['turret'] };
  if (has('ptz')) return { kind: 'camera', categories: ['ptz'] };
  if (has('fisheye')) return { kind: 'camera', categories: ['fisheye'] };
  if (has('panoramic')) return { kind: 'camera', categories: ['panoramic'] };
  if (has('doorbell')) return { kind: 'camera', categories: ['doorbell'] };
  if (has('covert')) return { kind: 'camera', categories: ['covert'] };
  if (has('floodlight')) return { kind: 'camera', categories: ['floodlight'] };
  if (has('box') && (has('camera') || has('cameras'))) {
    return { kind: 'camera', categories: ['box'] };
  }
  if (has('dual', 'lens') || has('dual', 'lens')) {
    return { kind: 'camera', categories: ['dual-lens'] };
  }
  if (has('camera') || has('cameras')) return { kind: 'camera' };

  return {};
}

function categoryWords(category: string): string {
  return category.replace(/[_-]+/g, ' ');
}

/**
 * Rank in the app instead of relying on BM25. Contentless FTS only supplies a
 * candidate set; exact model, brand, category and token coverage decide order.
 */
export function scoreDevice(query: ParsedQuery, device: RankableDevice): number {
  if (!query.normalized) return 0;

  const model = foldSearchText(device.modelNorm || device.model);
  const modelCompact = model.replace(/ /g, '');
  const brand = foldSearchText(device.brandNorm || device.brand);
  const category = categoryWords(device.category);
  const title = foldSearchText(device.title);
  const aliases = (device.aliases ?? []).map(foldSearchText);

  let score = 0;
  let hasMatch = false;

  if (model === query.normalized || modelCompact === query.compact) {
    score += 1600;
    hasMatch = true;
  } else if (model.startsWith(query.normalized) || modelCompact.startsWith(query.compact)) {
    score += 820;
    hasMatch = true;
  } else if (model.includes(query.normalized) || modelCompact.includes(query.compact)) {
    score += 460;
    hasMatch = true;
  }

  if (brand === query.normalized) {
    score += 1200;
    hasMatch = true;
  } else if (brand.startsWith(query.normalized)) {
    score += 620;
    hasMatch = true;
  }

  let matchedTokens = 0;
  for (const token of query.tokens) {
    let tokenScore = 0;
    if (model.includes(token)) tokenScore += 90;
    if (modelCompact.startsWith(token) && token.length >= 4) tokenScore += 220;
    if (brand.includes(token)) tokenScore += 110;
    if (category.includes(token)) tokenScore += 75;
    if (title.includes(token)) tokenScore += 45;
    if (aliases.some(alias => alias.includes(token))) tokenScore += 35;
    if (tokenScore > 0) {
      matchedTokens += 1;
      hasMatch = true;
    }
    score += tokenScore;
  }

  if (query.tokens.length > 1 && matchedTokens === query.tokens.length) {
    score += 180;
  } else if (matchedTokens > 0) {
    score += matchedTokens * 30;
  }

  const intent = searchIntent(query.tokens);
  if (intent.kind) {
    if (device.kind === intent.kind) {
      score += 380;
      hasMatch = true;
    } else score -= 180;
  }
  if (intent.categories?.includes(device.category)) {
    score += 320;
    hasMatch = true;
  }

  // Completeness and source counts are quality boosts, not search matches.
  // Without this guard an unrelated query returns the best-documented devices.
  if (!hasMatch && !intent.kind) return 0;

  score += Math.min(24, Math.max(0, device.completeness) / 4);
  score += Math.min(12, Math.max(0, device.sourceCount) * 2);
  if (device.stale) score -= 30;

  return score;
}

export function rankDevices(
  query: ParsedQuery,
  devices: RankableDevice[],
  limit = 60,
): SearchResult[] {
  const scored = devices
    .map(device => ({ ...device, score: scoreDevice(query, device) }))
    .filter(device => device.score > 0)
    .sort(
      (left, right) =>
        right.score - left.score ||
        right.completeness - left.completeness ||
        left.brandNorm.localeCompare(right.brandNorm) ||
        left.modelNorm.localeCompare(right.modelNorm),
    );

  return scored.slice(0, Math.max(1, limit));
}

const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const DATE_RE = /^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}$/;

/**
 * Pull model-like tokens from a QR/barcode payload. URLs are never opened or
 * fetched; only the printed text is used to search the local catalogue.
 */
export function extractModelCandidates(payload: string): string[] {
  const withoutUrls = payload.replace(/https?:\/\/\S+/gi, ' ');
  const found: string[] = [];
  const seen = new Set<string>();
  const matcher = /[A-Za-z0-9][A-Za-z0-9._/-]{3,}[A-Za-z0-9]/g;

  for (const match of withoutUrls.matchAll(matcher)) {
    const candidate = match[0].replace(/^[._/-]+|[._/-]+$/g, '');
    if (candidate.length < 4 || candidate.length > 48) continue;
    if (IPV4_RE.test(candidate) || DATE_RE.test(candidate)) continue;
    if (!/\d/.test(candidate) || !/[A-Za-z]/.test(candidate)) continue;
    if (/^(?:https?|www|http)$/i.test(candidate)) continue;
    const key = candidate.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    found.push(candidate);
    if (found.length >= 6) break;
  }

  return found;
}
