import { decodeSpec, CAMERA_SPEC_KEYS, RECORDER_SPEC_KEYS, NETWORK_SPEC_KEYS } from '../spec';

describe('spec codec array-v1', () => {
  test('decodes camera spec with bitmask and values', () => {
    // bitmask: res(1) | lens(4) | power(32) = 1 + 4 + 32 = 37
    // values: [res array, lens object, power object]
    const encoded = [
      37,
      [4, 2688, 1520, '4MP'],
      { n: 1, mm: '2.8', ap: 'F1.6' },
      { m: 'PoE (802.3af)', w: 6.5 },
    ];
    const decoded = decodeSpec('camera', encoded);
    expect(decoded.res).toEqual([4, 2688, 1520, '4MP']);
    expect(decoded.lens).toEqual({ n: 1, mm: '2.8', ap: 'F1.6' });
    expect(decoded.power).toEqual({ m: 'PoE (802.3af)', w: 6.5 });
    expect(decoded.sensor).toBeUndefined();
  });

  test('decodes recorder spec', () => {
    // bitmask: ch(1) | storage(16) = 1 + 16 = 17
    const encoded = [
      17,
      { ip: 8, analog: 0, total: 8 },
      { bays: 2, max_tb: 16 },
    ];
    const decoded = decodeSpec('recorder', encoded);
    expect(decoded.ch).toEqual({ ip: 8, analog: 0, total: 8 });
    expect(decoded.storage).toEqual({ bays: 2, max_tb: 16 });
    expect(decoded.rec_kind).toBeUndefined();
  });

  test('decodes network spec', () => {
    // bitmask: desc(1) | ports(32) = 1 + 32 = 33
    const encoded = [
      33,
      'PoE switch',
      [{ n: 8, t: '1000base-t' }],
    ];
    const decoded = decodeSpec('network', encoded);
    expect(decoded.desc).toBe('PoE switch');
    expect(decoded.ports).toEqual([{ n: 8, t: '1000base-t' }]);
    expect(decoded.part).toBeUndefined();
  });

  test('returns empty object for invalid input', () => {
    expect(decodeSpec('camera', null)).toEqual({});
    expect(decodeSpec('camera', [])).toEqual({});
    expect(decodeSpec('camera', {})).toEqual({});
    expect(decodeSpec('camera', [-1])).toEqual({});
  });

  test('key orders match expected', () => {
    expect(CAMERA_SPEC_KEYS[0]).toBe('res');
    expect(CAMERA_SPEC_KEYS[1]).toBe('sensor');
    expect(RECORDER_SPEC_KEYS[0]).toBe('ch');
    expect(RECORDER_SPEC_KEYS[1]).toBe('rec_kind');
    expect(NETWORK_SPEC_KEYS[0]).toBe('desc');
    expect(NETWORK_SPEC_KEYS[1]).toBe('part');
  });
});
