import { parseQuery, rankDevices, scoreDevice, extractModelCandidates, searchIntent } from '../search';
import type { DeviceSummary } from '../types';

describe('search', () => {
  const makeDevice = (overrides: Partial<DeviceSummary> = {}) => ({
    id: 1,
    publicId: 'camera:test',
    kind: 'camera' as const,
    category: 'dome',
    brand: 'Hikvision',
    brandNorm: 'hikvision',
    model: 'DS-2CD2143G2-I',
    modelNorm: 'ds-2cd2143g2-i',
    title: 'Hikvision DS-2CD2143G2-I',
    series: null,
    status: null,
    releaseYear: 2022,
    endSaleYear: null,
    endSupportYear: null,
    lastVerified: '2024-01-01',
    sourceUrl: 'https://example.com',
    sourceCount: 2,
    completeness: 85,
    stale: false,
    categoryNote: null,
    dataset: 'ch-bas',
    aliases: ['DS-2CD2143G2-IS'],
    ...overrides,
  });

  test('parseQuery normalizes and builds FTS tokens', () => {
    const q = parseQuery('  Hikvision  DS-2CD2143  ');
    expect(q.normalized).toBe('hikvision ds 2cd2143');
    expect(q.compact).toBe('hikvisionds2cd2143');
    expect(q.tokens).toEqual(['hikvision', 'ds', '2cd2143']);
    expect(q.fts).toBe('"hikvision"* "ds"* "2cd2143"*');
  });

  test('parseQuery handles Amharic', () => {
    const q = parseQuery('ካሜራ ሞዴል');
    expect(q.tokens.length).toBeGreaterThan(0);
  });

  test('scoreDevice ranks exact model highest', () => {
    const device = makeDevice();
    const query = parseQuery('DS-2CD2143G2-I');
    const score = scoreDevice(query, device);
    expect(score).toBeGreaterThan(1500);
  });

  test('scoreDevice ranks model prefix', () => {
    const device = makeDevice();
    const query = parseQuery('DS-2CD2143');
    const score = scoreDevice(query, device);
    expect(score).toBeGreaterThan(800);
  });

  test('scoreDevice ranks brand match', () => {
    const device = makeDevice({ model: 'OTHER-MODEL', modelNorm: 'other-model' });
    const query = parseQuery('Hikvision');
    const score = scoreDevice(query, device);
    expect(score).toBeGreaterThan(1100);
  });

  test('scoreDevice penalizes wrong kind when intent detected', () => {
    const camera = makeDevice({ kind: 'camera' as const });
    const query = parseQuery('poe switch');
    const score = scoreDevice(query, camera);
    expect(score).toBeLessThan(0);
  });

  test('unrelated devices do not match on completeness alone', () => {
    const device = makeDevice();
    const query = parseQuery('qqqqqqqqqqqqqqqqqq');
    expect(scoreDevice(query, device)).toBe(0);
    expect(rankDevices(query, [device], 10)).toEqual([]);
  });

  test('rankDevices sorts by score and completeness', () => {
    const devices = [
      makeDevice({ publicId: 'a', completeness: 50 }),
      makeDevice({ publicId: 'b', completeness: 90 }),
      makeDevice({ publicId: 'c', completeness: 70 }),
    ];
    const query = parseQuery('Hikvision');
    const ranked = rankDevices(query, devices, 10);
    expect(ranked[0].publicId).toBe('b');
    expect(ranked[1].publicId).toBe('c');
    expect(ranked[2].publicId).toBe('a');
  });

  test('extractModelCandidates finds model-like strings', () => {
    const payload = 'Device: DS-2CD2143G2-I, MAC: 00:11:22:33:44:55, FW: 5.5.0';
    const candidates = extractModelCandidates(payload);
    expect(candidates).toContain('DS-2CD2143G2-I');
    expect(candidates).not.toContain('00:11:22:33:44:55');
    expect(candidates).not.toContain('5.5.0');
  });

  test('extractModelCandidates ignores URLs', () => {
    const payload = 'https://hikvision.com/DS-2CD2143G2-I manual';
    const candidates = extractModelCandidates(payload);
    expect(candidates).not.toContain('https://hikvision.com/DS-2CD2143G2-I');
  });

  test('searchIntent detects network categories', () => {
    expect(searchIntent(['poe', 'switch'])).toEqual({ kind: 'network', categories: ['poe_switch', 'switch'] });
    expect(searchIntent(['access', 'point'])).toEqual({ kind: 'network', categories: ['access_point'] });
    expect(searchIntent(['router'])).toEqual({ kind: 'network', categories: ['router'] });
    expect(searchIntent(['wireless'])).toEqual({ kind: 'network', categories: ['wireless_device', 'access_point'] });
  });

  test('searchIntent detects camera categories', () => {
    expect(searchIntent(['bullet'])).toEqual({ kind: 'camera', categories: ['bullet'] });
    expect(searchIntent(['ptz'])).toEqual({ kind: 'camera', categories: ['ptz'] });
    expect(searchIntent(['camera'])).toEqual({ kind: 'camera' });
  });

  test('searchIntent detects recorder categories', () => {
    expect(searchIntent(['nvr'])).toEqual({ kind: 'recorder', categories: ['nvr'] });
    expect(searchIntent(['dvr'])).toEqual({ kind: 'recorder', categories: ['dvr'] });
    expect(searchIntent(['recorder'])).toEqual({ kind: 'recorder' });
  });
});
