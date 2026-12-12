import { importantSpecCoverage, importantSpecKeys, missingImportantKeys } from '../specView';

describe('important specification coverage', () => {
  test('camera keys are the field-critical set', () => {
    expect(importantSpecKeys('camera')).toEqual(['res', 'sensor', 'lens', 'power', 'proto']);
  });

  test('counts only present values', () => {
    const specs = { res: [4, 2688, 1520, '4MP'], sensor: '', lens: null, power: { m: 'PoE' } };
    expect(importantSpecCoverage('camera', specs)).toEqual({ present: 2, total: 5 });
    expect(missingImportantKeys('camera', specs)).toEqual(['sensor', 'lens', 'proto']);
  });

  test('handles empty records and all field kinds', () => {
    expect(importantSpecCoverage('camera', {})).toEqual({ present: 0, total: 5 });
    expect(importantSpecCoverage('recorder', { ch: 8, storage: 4 })).toEqual({ present: 2, total: 4 });
    expect(importantSpecCoverage('network', { ports: 8 })).toEqual({ present: 1, total: 3 });
  });
});
