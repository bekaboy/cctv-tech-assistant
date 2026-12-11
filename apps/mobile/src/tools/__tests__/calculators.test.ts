import { poeBudget, storageEstimate, subnetInfo, parseIpv4, formatIpv4 } from '../calculators';

describe('calculators', () => {
  describe('poeBudget', () => {
    test('calculates total load and headroom', () => {
      const result = poeBudget(130, 7.5, 8);
      expect(result).not.toBeNull();
      expect(result!.totalW).toBe(60);
      expect(result!.headroomW).toBe(70);
      expect(result!.utilisation).toBeCloseTo(60 / 130, 4);
      expect(result!.overBudget).toBe(false);
    });

    test('detects over budget', () => {
      const result = poeBudget(60, 10, 8);
      expect(result!.overBudget).toBe(true);
      expect(result!.headroomW).toBe(-20);
    });

    test('returns null for invalid inputs', () => {
      expect(poeBudget(0, 5, 4)).toBeNull();
      expect(poeBudget(100, -1, 4)).toBeNull();
      expect(poeBudget(100, 5, 0)).toBeNull();
      expect(poeBudget(NaN, 5, 4)).toBeNull();
    });
  });

  describe('storageEstimate', () => {
    test('calculates TB for continuous recording', () => {
      // 1 Mbps * 1 camera * 1 day * 24h = 0.0108 TB
      // 4 Mbps * 8 cameras * 14 days * 24h = 4 * 8 * 14 * 0.0108 = 4.8384 TB
      const result = storageEstimate(4, 8, 14, 24);
      expect(result).not.toBeNull();
      expect(result!.tb).toBeCloseTo(4.8384, 1);
      expect(result!.withHeadroomTb).toBeCloseTo(result!.tb * 1.1, 1);
    });

    test('handles partial-day recording', () => {
      // 4 Mbps * 8 cameras * 14 days * 12h = half of continuous
      const result = storageEstimate(4, 8, 14, 12);
      expect(result!.tb).toBeCloseTo(2.4192, 1);
    });

    test('returns null for invalid inputs', () => {
      expect(storageEstimate(0, 4, 7, 24)).toBeNull();
      expect(storageEstimate(4, 0, 7, 24)).toBeNull();
      expect(storageEstimate(4, 4, 0, 24)).toBeNull();
      expect(storageEstimate(4, 4, 7, 0)).toBeNull();
      expect(storageEstimate(4, 4, 7, 25)).toBeNull();
      expect(storageEstimate(4, 4, 7, -1)).toBeNull();
    });
  });

  describe('subnetInfo', () => {
    test('parses and formats IPv4', () => {
      expect(parseIpv4('192.168.1.10')).toBe(0xc0a8010a);
      expect(formatIpv4(0xc0a8010a)).toBe('192.168.1.10');
      expect(parseIpv4('10.0.0.1')).toBe(0x0a000001);
      expect(parseIpv4('255.255.255.255')).toBe(0xffffffff);
    });

    test('returns null for invalid IPv4', () => {
      expect(parseIpv4('256.1.1.1')).toBeNull();
      expect(parseIpv4('192.168.1')).toBeNull();
      expect(parseIpv4('192.168.1.1.1')).toBeNull();
      expect(parseIpv4('abc.def.ghi.jkl')).toBeNull();
    });

    test('calculates /24 subnet', () => {
      const result = subnetInfo('192.168.1.10', 24);
      expect(result).not.toBeNull();
      expect(result!.network).toBe('192.168.1.0');
      expect(result!.broadcast).toBe('192.168.1.255');
      expect(result!.first).toBe('192.168.1.1');
      expect(result!.last).toBe('192.168.1.254');
      expect(result!.hosts).toBe(254);
      expect(result!.prefix).toBe(24);
    });

    test('calculates /30 subnet', () => {
      const result = subnetInfo('10.0.0.2', 30);
      expect(result!.network).toBe('10.0.0.0');
      expect(result!.broadcast).toBe('10.0.0.3');
      expect(result!.first).toBe('10.0.0.1');
      expect(result!.last).toBe('10.0.0.2');
      expect(result!.hosts).toBe(2);
    });

    test('calculates /31 subnet (point-to-point)', () => {
      const result = subnetInfo('10.0.0.0', 31);
      expect(result!.hosts).toBe(2);
      expect(result!.first).toBe('10.0.0.0');
      expect(result!.last).toBe('10.0.0.1');
    });

    test('calculates /32 subnet (single host)', () => {
      const result = subnetInfo('10.0.0.5', 32);
      expect(result!.hosts).toBe(1);
      expect(result!.first).toBe('10.0.0.5');
      expect(result!.last).toBe('10.0.0.5');
    });

    test('returns null for invalid prefix', () => {
      expect(subnetInfo('192.168.1.1', -1)).toBeNull();
      expect(subnetInfo('192.168.1.1', 33)).toBeNull();
      expect(subnetInfo('invalid', 24)).toBeNull();
    });
  });
});
