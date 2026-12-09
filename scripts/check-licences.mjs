#!/usr/bin/env node
/**
 * Licence policy gate.
 *
 * This checks the production dependency graph, not a claim of legal approval.
 * It blocks strong copyleft and unreviewed licences, and records attribution
 * obligations for the reviewed exceptions below.
 *
 * Usage: pnpm licenses list --prod --json | node scripts/check-licences.mjs
 */
import { readFileSync } from 'node:fs';

const reviewedExceptions = new Map([
  ['valid-url', 'MIT text in LICENSE; package.json omits the field'],
  ['caniuse-lite', 'CC-BY-4.0 data; attribution notice required'],
  ['lightningcss', 'MPL-2.0 build tool; file-level copyleft, unmodified'],
  ['lightningcss-linux-x64-gnu', 'MPL-2.0 build tool; file-level copyleft, unmodified'],
  ['lightningcss-linux-x64-musl', 'MPL-2.0 build tool; file-level copyleft, unmodified'],
]);

const approved = new Set([
  '0BSD',
  'Apache-2.0',
  'BSD',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'BlueOak-1.0.0',
  'CC0-1.0',
  'ISC',
  'MIT',
  'OFL-1.1',
  'Python-2.0',
  'Unlicense',
  'WTFPL',
  'Zlib',
]);

const deniedPattern = /^(A?GPL|LGPL|SSPL|CPAL|EUPL|OSL|CPL|CC-BY-NC|CC-BY-ND)/i;

function normalize(expression) {
  return expression
    .replace(/\bApache 2(\.0)?\b/gi, 'Apache-2.0')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitTopLevel(expression, operator) {
  const parts = [];
  let depth = 0;
  let current = '';
  const token = ` ${operator} `;
  for (let index = 0; index < expression.length; index += 1) {
    const char = expression[index];
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (depth === 0 && expression.slice(index, index + token.length) === token) {
      parts.push(current.trim());
      current = '';
      index += token.length - 1;
      continue;
    }
    current += char;
  }
  parts.push(current.trim());
  return parts.length > 1 ? parts : [];
}

function isApproved(expression) {
  const clean = normalize(expression).replace(/[()]/g, ' ').trim();

  const orParts = splitTopLevel(clean, 'OR');
  if (orParts.length > 0) return orParts.some(isApproved);

  const andParts = splitTopLevel(clean, 'AND');
  if (andParts.length > 0) return andParts.every(isApproved);

  const token = clean.replace(/\s+WITH\s+.*$/i, '').trim();
  return approved.has(token);
}

function packageNames(entry) {
  return entry.versions?.length
    ? entry.versions.map(version => `${entry.name}@${version}`)
    : [entry.name];
}

const input = JSON.parse(readFileSync(0, 'utf8'));
let packages = 0;
let exceptionCount = 0;
const denied = [];
const exceptions = [];

for (const [license, entries] of Object.entries(input)) {
  for (const entry of entries) {
    packages += 1;
    const exception = reviewedExceptions.get(entry.name);
    if (exception && !isApproved(license)) {
      exceptionCount += 1;
      exceptions.push(`${entry.name} (${license}): ${exception}`);
      continue;
    }
    if (deniedPattern.test(license) || !isApproved(license)) {
      denied.push(`${packageNames(entry).join(', ')} [${license}]`);
    }
  }
}

if (exceptions.length > 0) {
  console.log('Reviewed licence exceptions:');
  for (const item of exceptions) console.log(`  - ${item}`);
}

if (denied.length > 0) {
  console.error(`Unapproved licences (${denied.length}):`);
  for (const item of denied) console.error(`  - ${item}`);
  process.exit(1);
}

console.log(`LICENCES: packages=${packages} exceptions=${exceptionCount} denied=0`);
