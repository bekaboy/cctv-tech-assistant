#!/usr/bin/env node
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import tinycolor from 'tinycolor2';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const tokensPath = join(__dirname, '..', 'tokens.json');

const tokens = JSON.parse(readFileSync(tokensPath, 'utf-8'));

function luminance(hex: string): number {
  const c = tinycolor(hex).toRgb();
  if (!c) return 0;
  const rgb = [c.r, c.g, c.b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(hex1: string, hex2: string): number {
  const L1 = luminance(hex1);
  const L2 = luminance(hex2);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

function checkPair(name: string, fg: string, bg: string, minRatio: number, context: string): boolean {
  const ratio = contrastRatio(fg, bg);
  const pass = ratio >= minRatio;
  const status = pass ? '✅ PASS' : '❌ FAIL';
  console.log(`${status} ${name}: ${ratio.toFixed(2)}:1 (min ${minRatio}:1) — ${context}`);
  return pass;
}

function extractColor(obj: unknown, path: string): string | null {
  if (!obj || typeof obj !== 'object') return null;
  const keys = path.split('.');
  let current: unknown = obj;
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return null;
    }
  }
  return current && typeof current === 'object' && 'hex' in current ? (current as { hex: string }).hex : null;
}

console.log('═══════════════════════════════════════════════════════════════');
console.log(`UI Tokens Contrast Check — Accent ${tokens.accent} (${tokens.accentName})`);
console.log(`Decision: ${tokens.decision} | Version: ${tokens.version} | Updated: ${tokens.updated}`);
console.log('═══════════════════════════════════════════════════════════════\n');

let allPass = true;

const lightSurface = extractColor(tokens.color, 'surface.base');
const lightSurfaceElevated = extractColor(tokens.color, 'surface.elevated');
const darkSurface = extractColor(tokens.color, 'surfaceDark.base');
const darkSurfaceElevated = extractColor(tokens.color, 'surfaceDark.elevated');

if (!lightSurface || !darkSurface) {
  console.error('❌ Missing surface base colors');
  process.exit(1);
}

// Text on light surfaces
allPass &= checkPair(
  'text.primary on surface.base (light)',
  extractColor(tokens.color, 'text.primary')!,
  lightSurface,
  4.5,
  'WCAG AA body text'
);
allPass &= checkPair(
  'text.secondary on surface.base (light)',
  extractColor(tokens.color, 'text.secondary')!,
  lightSurface,
  4.5,
  'WCAG AA body text'
);
allPass &= checkPair(
  'text.tertiary on surface.base (light)',
  extractColor(tokens.color, 'text.tertiary')!,
  lightSurface,
  3.0,
  'WCAG AA large text / UI elements'
);
allPass &= checkPair(
  'text.disabled on surface.base (light)',
  extractColor(tokens.color, 'text.disabled')!,
  lightSurface,
  3.0,
  'Disabled state (lower threshold accepted)'
);

// Text on dark surfaces
allPass &= checkPair(
  'textDark.primary on surfaceDark.base (dark)',
  extractColor(tokens.color, 'textDark.primary')!,
  darkSurface,
  4.5,
  'WCAG AA body text'
);
allPass &= checkPair(
  'textDark.secondary on surfaceDark.base (dark)',
  extractColor(tokens.color, 'textDark.secondary')!,
  darkSurface,
  4.5,
  'WCAG AA body text'
);
allPass &= checkPair(
  'textDark.tertiary on surfaceDark.base (dark)',
  extractColor(tokens.color, 'textDark.tertiary')!,
  darkSurface,
  3.0,
  'WCAG AA large text / UI elements'
);
allPass &= checkPair(
  'textDark.disabled on surfaceDark.base (dark)',
  extractColor(tokens.color, 'textDark.disabled')!,
  darkSurface,
  3.0,
  'Disabled state (lower threshold accepted)'
);

// Brand accent on white (light mode)
const brandLight = extractColor(tokens.color, 'brand.light');
const brandHoverLight = extractColor(tokens.color, 'brand.hover');
const brandOnLight = extractColor(tokens.color, 'brand.onBrand');
if (brandLight && brandOnLight) {
  allPass &= checkPair(
    'brand.light on brand.onBrand (light)',
    brandOnLight,
    brandLight,
    4.5,
    'Button text on brand background'
  );
  allPass &= checkPair(
    'brand.hover on brand.onBrand (light)',
    brandOnLight,
    brandHoverLight!,
    4.5,
    'Hover button text on brand background'
  );
}

// Brand accent on dark surface (dark mode)
const brandDarkLight = extractColor(tokens.color, 'brandDark.light');
const brandDarkHover = extractColor(tokens.color, 'brandDark.hover');
const brandDarkOn = extractColor(tokens.color, 'brandDark.onBrand');
if (brandDarkLight && brandDarkOn) {
  allPass &= checkPair(
    'brandDark.light on brandDark.onBrand (dark)',
    brandDarkOn,
    brandDarkLight,
    4.5,
    'Button text on brand background (dark)'
  );
  allPass &= checkPair(
    'brandDark.hover on brandDark.onBrand (dark)',
    brandDarkOn,
    brandDarkHover!,
    4.5,
    'Hover button text on brand background (dark)'
  );
}

// Focus ring on surfaces
const focusLight = extractColor(tokens.color, 'border.focus');
const focusDark = extractColor(tokens.color, 'border.focusDark');
if (focusLight) {
  allPass &= checkPair(
    'border.focus on surface.base (light)',
    focusLight,
    lightSurface,
    3.0,
    'Focus indicator (WCAG 2.4.7)'
  );
}
if (focusDark) {
  allPass &= checkPair(
    'border.focusDark on surfaceDark.base (dark)',
    focusDark,
    darkSurface,
    3.0,
    'Focus indicator (WCAG 2.4.7)'
  );
}

// Border on surfaces
const borderControlLight = extractColor(tokens.color, 'border.control');
const borderControlDark = extractColor(tokens.color, 'border.controlDark');
if (borderControlLight) {
  allPass &= checkPair(
    'border.control on surface.base (light)',
    borderControlLight,
    lightSurface,
    3.0,
    'Input border (WCAG 1.4.11)'
  );
}
if (borderControlDark) {
  allPass &= checkPair(
    'border.controlDark on surfaceDark.base (dark)',
    borderControlDark,
    darkSurface,
    3.0,
    'Input border (WCAG 1.4.11)'
  );
}

// Semantic colors on white
const dangerLight = extractColor(tokens.color, 'danger.light');
const successLight = extractColor(tokens.color, 'success.light');
const warningLight = extractColor(tokens.color, 'warning.light');
if (dangerLight) allPass &= checkPair('danger.light on white', dangerLight, '#FFFFFF', 4.5, 'Error text');
if (successLight) allPass &= checkPair('success.light on white', successLight, '#FFFFFF', 4.5, 'Success text');
if (warningLight) allPass &= checkPair('warning.light on white', warningLight, '#FFFFFF', 4.5, 'Warning text');

// Semantic colors on black
const dangerDark = extractColor(tokens.color, 'danger.dark');
const successDark = extractColor(tokens.color, 'success.dark');
const warningDark = extractColor(tokens.color, 'warning.dark');
if (dangerDark) allPass &= checkPair('danger.dark on black', dangerDark, '#0A0A0A', 4.5, 'Error text (dark)');
if (successDark) allPass &= checkPair('success.dark on black', successDark, '#0A0A0A', 4.5, 'Success text (dark)');
if (warningDark) allPass &= checkPair('warning.dark on black', warningDark, '#0A0A0A', 4.5, 'Warning text (dark)');

console.log('\n═══════════════════════════════════════════════════════════════');
if (allPass) {
  console.log('✅ ALL CONTRAST CHECKS PASSED');
  console.log('═══════════════════════════════════════════════════════════════');
  process.exit(0);
} else {
  console.log('❌ SOME CONTRAST CHECKS FAILED');
  console.log('═══════════════════════════════════════════════════════════════');
  process.exit(1);
}