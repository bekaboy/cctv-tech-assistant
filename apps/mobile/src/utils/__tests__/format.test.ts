import { formatEtbMinor, formatLongDate, formatShortDate, formatTime } from '../format';

describe('ETB integer minor units', () => {
  it('shows whole amounts without decimals', () => {
    expect(formatEtbMinor(8_450_000)).toBe('ETB 84,500');
    expect(formatEtbMinor(0)).toBe('ETB 0');
  });

  it('shows exactly two decimals when the amount is fractional', () => {
    expect(formatEtbMinor(8_450_050)).toBe('ETB 84,500.50');
  });

  it('rejects non-integer minor units', () => {
    expect(() => formatEtbMinor(12.5)).toThrow(RangeError);
  });
});

describe('Africa/Addis_Ababa display', () => {
  const utc = '2026-12-09T07:00:00Z';

  it('formats the Gregorian date in English', () => {
    expect(formatLongDate('en', utc)).toBe('9 December 2026');
    expect(formatShortDate('en', utc)).toBe('9 Dec');
  });

  it('formats the 24-hour Addis clock, not UTC', () => {
    expect(formatTime('en', utc)).toBe('10:00');
  });

  it('keeps the Gregorian year in Amharic', () => {
    expect(formatLongDate('am', utc)).toContain('2026');
  });
});
