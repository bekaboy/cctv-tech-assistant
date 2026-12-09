#!/usr/bin/env node
/**
 * Token contrast gate — Accent B, pure-neutral contract.
 *
 * Authority: DESIGN.md §1.2, §2.4 and design-taste-SKILL.md §6.
 * The check runs every text, control, brand, and state token against every
 * surface step in both themes. A failing ratio exits 1. No waivers.
 */
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const tokensPath = join(__dirname, '..', 'tokens.json');
const tokens = JSON.parse(readFileSync(tokensPath, 'utf-8'));

const hex = (value) => {
  const match = /^#([0-9a-f]{6})$/i.exec((value || '').trim());
  return match ? [0, 2, 4].map((i) => parseInt(match[1].slice(i, i + 2), 16)) : null;
};

const luminance = ([r, g, b]) => {
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

const ratio = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const color = (path) => {
  const value = path.split('.').reduce((current, key) => current?.[key], tokens.color);
  return value?.hex ?? null;
};

const lightSurfaces = ['surface.base', 'surface.elevated', 'surface.raised', 'surface.sunken'];
const darkSurfaces = ['surfaceDark.base', 'surfaceDark.elevated', 'surfaceDark.raised', 'surfaceDark.sunken'];

let failures = 0;
const rows = [];

function check(token, min, surfaces) {
  const fgHex = color(token);
  if (!fgHex || !hex(fgHex)) {
    failures++;
    rows.push({ ok: false, label: token, detail: 'missing or not #rrggbb' });
    return;
  }
  let worst = null;
  for (const surface of surfaces) {
    const bgHex = color(surface);
    if (!bgHex || !hex(bgHex)) {
      failures++;
      rows.push({ ok: false, label: token, detail: `target ${surface} missing or not #rrggbb` });
      return;
    }
    const value = ratio(hex(fgHex), hex(bgHex));
    if (!worst || value < worst.value) worst = { value, surface, bgHex };
  }
  const ok = worst.value >= min;
  if (!ok) failures++;
  rows.push({
    ok,
    label: token,
    detail: `${worst.value.toFixed(2)}:1 on ${worst.surface} ${worst.bgHex} (min ${min.toFixed(1)}:1)`,
  });
}

function lock(token, expected) {
  const actual = color(token);
  const ok = actual?.toUpperCase() === expected.toUpperCase();
  if (!ok) failures++;
  rows.push({ ok, label: token, detail: ok ? `locked ${actual}` : `expected ${expected}, found ${actual}` });
}

console.log('═══════════════════════════════════════════════════════════════');
console.log(`UI Tokens Contrast Check — Accent ${tokens.accent} (${tokens.accentName})`);
console.log(`Decision: ${tokens.decision} | Version: ${tokens.version} | Updated: ${tokens.updated}`);
console.log('═══════════════════════════════════════════════════════════════');
console.log('\n[light]');
check('text.primary', 13, lightSurfaces);
check('text.secondary', 4.5, lightSurfaces);
check('text.tertiary', 4.5, lightSurfaces);
check('text.disabled', 3, lightSurfaces);
check('border.control', 3, lightSurfaces);
check('border.focus', 3, lightSurfaces);
check('brand.light', 3, lightSurfaces);
check('danger.light', 4.5, lightSurfaces);
check('warning.light', 4.5, lightSurfaces);

console.log('\n[dark]');
check('textDark.primary', 13, darkSurfaces);
check('textDark.secondary', 4.5, darkSurfaces);
check('textDark.tertiary', 4.5, darkSurfaces);
check('textDark.disabled', 3, darkSurfaces);
check('border.controlDark', 3, darkSurfaces);
check('border.focusDark', 3, darkSurfaces);
check('brandDark.light', 3, darkSurfaces);
check('danger.dark', 4.5, darkSurfaces);
check('warning.dark', 4.5, darkSurfaces);

console.log('\n[brand lock and on-brand]');
lock('brand.light', '#1F5C8B');
lock('brandDark.light', '#7FB3D9');
check('brand.onBrand', 4.5, ['brand.light']);
check('brandDark.onBrand', 4.5, ['brandDark.light']);

console.log('\n[neutral ramp]');
for (const surface of [...lightSurfaces, ...darkSurfaces]) {
  const value = color(surface);
  const rgb = hex(value);
  if (!rgb) {
    failures++;
    rows.push({ ok: false, label: surface, detail: 'missing or not #rrggbb' });
    continue;
  }
  const spread = Math.max(...rgb) - Math.min(...rgb);
  const ok = spread === 0;
  if (!ok) failures++;
  rows.push({ ok, label: surface, detail: `${value} spread ${spread} (must be 0)` });
}

if (tokens.color.success) {
  failures++;
  rows.push({ ok: false, label: 'color.success', detail: 'unapproved token (DESIGN.md defines no success color)' });
}

for (const row of rows) {
  console.log(`${row.ok ? 'PASS' : 'FAIL'} ${row.label}: ${row.detail}`);
}

console.log('\n═══════════════════════════════════════════════════════════════');
if (failures === 0) {
  console.log(`CONTRAST: checks=${rows.length} failures=0`);
  console.log('✅ ALL CONTRAST CHECKS PASSED');
  console.log('═══════════════════════════════════════════════════════════════');
  process.exit(0);
}
console.log(`CONTRAST: checks=${rows.length} failures=${failures}`);
console.log('❌ SOME CONTRAST CHECKS FAILED');
console.log('═══════════════════════════════════════════════════════════════');
process.exit(1);
