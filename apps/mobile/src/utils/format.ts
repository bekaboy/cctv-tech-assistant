import type { Locale } from '../i18n';

export const DISPLAY_TIME_ZONE = 'Africa/Addis_Ababa';

function localeTag(locale: Locale): string {
  return locale === 'am' ? 'am-ET' : 'en-GB';
}

function isDate(value: string | number | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

/** Gregorian date in Africa/Addis_Ababa. UTC storage is never displayed raw. */
export function formatLongDate(locale: Locale, value: string | number | Date): string {
  return new Intl.DateTimeFormat(localeTag(locale), {
    timeZone: DISPLAY_TIME_ZONE,
    calendar: 'gregory',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(isDate(value));
}

export function formatShortDate(locale: Locale, value: string | number | Date): string {
  return new Intl.DateTimeFormat(localeTag(locale), {
    timeZone: DISPLAY_TIME_ZONE,
    calendar: 'gregory',
    day: 'numeric',
    month: 'short',
  }).format(isDate(value));
}

/** 24-hour clock in Africa/Addis_Ababa. */
export function formatTime(locale: Locale, value: string | number | Date): string {
  return new Intl.DateTimeFormat(localeTag(locale), {
    timeZone: DISPLAY_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(isDate(value));
}

function formatCount(value: number, fractionDigits: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/**
 * ETB is stored as integer minor units. Shows no decimals when the amount is
 * whole, otherwise exactly two decimals. The `ETB` identifier stays Latin.
 */
export function formatEtbMinor(minor: number): string {
  if (!Number.isInteger(minor)) {
    throw new RangeError('ETB amounts must be integer minor units');
  }
  const whole = Math.trunc(minor / 100);
  const fraction = Math.abs(minor % 100);
  if (fraction === 0) {
    return `ETB ${formatCount(whole, 0)}`;
  }
  return `ETB ${formatCount(minor / 100, 2)}`;
}
