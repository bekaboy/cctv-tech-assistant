#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const EXTENSIONS = ['.md', '.mdx'];
const IGNORE_DIRS = ['node_modules', 'dist', 'build', '.turbo', '.git', 'spikes', '.expo'];

const linkRe = /(?<!!)\[([^\]]*)\]\(([^)]+)\)/g;

function walk(dir) {
  let files = [];
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (!IGNORE_DIRS.includes(entry) && !entry.startsWith('.')) {
        files.push(...walk(full));
      }
    } else if (EXTENSIONS.includes(path.extname(entry))) {
      files.push(full);
    }
  }
  return files;
}

const files = walk(ROOT);
let totalLinks = 0;
let uniquePairs = new Set();
let missing = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf-8');
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let match;
    while ((match = linkRe.exec(line)) !== null) {
      const target = match[2].split()[0].replace(/^["']|["']$/g, '');
      if (!target || target.startsWith('#') || target.startsWith('http://') || target.startsWith('https://') || target.startsWith('mailto:') || target.startsWith('tel:')) {
        continue;
      }
      const pathPart = target.split('#')[0].split('?')[0];
      if (!pathPart) continue;

      totalLinks++;
      const pair = `${file}|${pathPart}`;
      uniquePairs.add(pair);

      const dest = path.resolve(path.join(path.dirname(file), pathPart));
      if (!fs.existsSync(dest)) {
        missing.push({ file, link: target, target: dest });
      }
    }
  }
}

console.log('═══════════════════════════════════════════════════════════════');
console.log('Documentation Link Check');
console.log('═══════════════════════════════════════════════════════════════');
console.log(`Files scanned: ${files.length}`);
console.log(`Link occurrences: ${totalLinks}`);
console.log(`Unique file-target pairs: ${uniquePairs.size}`);
console.log(`Missing targets: ${missing.length}`);
console.log('═══════════════════════════════════════════════════════════════');

if (missing.length > 0) {
  console.log('\n❌ MISSING LINKS:');
  for (const m of missing) {
    console.log(`  ${path.relative(ROOT, m.file)} → ${m.link}`);
    console.log(`    Expected at: ${path.relative(ROOT, m.target)}`);
  }
  process.exit(1);
} else {
  console.log('\n✅ ALL LINKS RESOLVE');
  process.exit(0);
}