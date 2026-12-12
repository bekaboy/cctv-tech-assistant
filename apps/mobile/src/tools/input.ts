/** Strict decimal parsing for calculator fields. A comma is accepted as 7,5. */
export function parseDecimalInput(value: string): number {
  const normalized = value.trim().replace(',', '.');
  if (!normalized || !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return Number.NaN;
  return Number(normalized);
}

export function parseIntegerInput(value: string): number {
  const normalized = value.trim();
  if (!normalized || !/^[+-]?\d+$/.test(normalized)) return Number.NaN;
  return Number(normalized);
}
