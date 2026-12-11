export interface PoeResult {
  totalW: number;
  headroomW: number;
  utilisation: number;
  overBudget: boolean;
}

export function poeBudget(
  budgetW: number,
  loadW: number,
  count: number,
): PoeResult | null {
  if (!Number.isFinite(budgetW) || budgetW <= 0) return null;
  if (!Number.isFinite(loadW) || loadW < 0) return null;
  if (!Number.isFinite(count) || count <= 0) return null;

  const totalW = loadW * count;
  return {
    totalW,
    headroomW: budgetW - totalW,
    utilisation: totalW / budgetW,
    overBudget: totalW > budgetW,
  };
}

export interface StorageResult {
  tb: number;
  withHeadroomTb: number;
}

/**
 * Decimal terabytes. 1 Mbps for one camera for one day at 24 h is 10.8 GB.
 * Motion recording, audio and recorder overhead are not modelled.
 */
export function storageEstimate(
  bitrateMbps: number,
  cameras: number,
  days: number,
  hoursPerDay: number,
): StorageResult | null {
  if (!Number.isFinite(bitrateMbps) || bitrateMbps <= 0) return null;
  if (!Number.isFinite(cameras) || cameras <= 0) return null;
  if (!Number.isFinite(days) || days <= 0) return null;
  if (!Number.isFinite(hoursPerDay) || hoursPerDay <= 0 || hoursPerDay > 24) return null;

  const tb = (bitrateMbps * cameras * days * hoursPerDay * 3600 * 1_000_000) / 8 / 1_000_000_000_000;
  return { tb, withHeadroomTb: tb * 1.1 };
}

export interface SubnetResult {
  network: string;
  broadcast: string;
  first: string;
  last: string;
  hosts: number;
  prefix: number;
}

export function parseIpv4(value: string): number | null {
  const parts = value.trim().split('.');
  if (parts.length !== 4) return null;
  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (!Number.isInteger(octet) || octet < 0 || octet > 255) return null;
    result = result * 256 + octet;
  }
  return result >>> 0;
}

export function formatIpv4(value: number): string {
  const n = value >>> 0;
  return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

export function subnetInfo(address: string, prefix: number): SubnetResult | null {
  const ip = parseIpv4(address);
  if (ip === null) return null;
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;

  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const usable = 2 ** (32 - prefix);

  if (prefix === 32) {
    return {
      network: formatIpv4(network),
      broadcast: formatIpv4(broadcast),
      first: formatIpv4(network),
      last: formatIpv4(broadcast),
      hosts: 1,
      prefix,
    };
  }

  if (prefix === 31) {
    return {
      network: formatIpv4(network),
      broadcast: formatIpv4(broadcast),
      first: formatIpv4(network),
      last: formatIpv4(broadcast),
      hosts: 2,
      prefix,
    };
  }

  return {
    network: formatIpv4(network),
    broadcast: formatIpv4(broadcast),
    first: formatIpv4((network + 1) >>> 0),
    last: formatIpv4((broadcast - 1) >>> 0),
    hosts: usable - 2,
    prefix,
  };
}
