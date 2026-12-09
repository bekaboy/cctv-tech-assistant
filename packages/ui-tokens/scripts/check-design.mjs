#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname, relative, resolve } from 'path';

const ROOT = resolve(process.cwd(), '..', '..');
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];
const IGNORE_DIRS = ['node_modules', 'dist', 'build', '.turbo', '.git', 'spikes', '.expo'];

const BANNED_PATTERNS = [
  { pattern: /linear-gradient|radial-gradient|conic-gradient/i, message: 'Gradients are banned. Use token colors only.' },
  { pattern: /border-radius\s*:\s*(?!0|var\(--radius)/i, message: 'Hardcoded border-radius. Use radius tokens.' },
  { pattern: /box-shadow\s*:\s*(?!var\(--shadow)/i, message: 'Hardcoded box-shadow. Use shadow tokens.' },
  { pattern: /background(-color)?\s*:\s*#[0-9a-fA-F]{3,8}/i, message: 'Hardcoded hex color. Use color tokens.' },
  { pattern: /color\s*:\s*#[0-9a-fA-F]{3,8}/i, message: 'Hardcoded hex color. Use color tokens.' },
  { pattern: /padding\s*:\s*\d+px/i, message: 'Hardcoded pixel padding. Use spacing tokens.' },
  { pattern: /margin\s*:\s*\d+px/i, message: 'Hardcoded pixel margin. Use spacing tokens.' },
  { pattern: /font-size\s*:\s*\d+px/i, message: 'Hardcoded pixel font-size. Use typography tokens.' },
  { pattern: /font-family\s*:\s*[^;]+(Inter|Noto|JetBrains Mono)[^;]*;/i, message: 'Hardcoded font-family. Use typography tokens.' },
  { pattern: /\.pill|\.badge|\.chip/i, message: 'Pills/badges/chips are banned. Use plain text with tokens.' },
  { pattern: /:where\([^)]*\)\s*\{[^}]*gradient/i, message: 'Gradient in :where(). Banned.' },
  { pattern: /emoji|😀|😃|😄|😁|😆|😅|😂|🤣|😊|😇|🙂|🙃|😉|😌|😍|🥰|😘|😗|😙|😚|😋|😛|😝|😜|🤪|🤨|🧐|🤓|😎|🤩|🥳|😏|😒|😞|😔|😟|😕|🙁|☹️|😣|😖|😫|😩|🥺|😢|😭|😤|😠|😡|🤬|🤯|😳|🥵|🥶|😱|😨|😰|😥|😓|🤗|🤔|🤭|🤫|🤥|😶|😐|😑|😬|🙄|😯|😦|😧|😮|😲|🥱|😴|🤤|😪|😵|🤐|🥴|🤢|🤮|🤧|😷|🤒|🤕|🤑|🤠|😈|👿|👹|👺|🤡|💩|👻|💀|☠️|👽|👾|🤖|🎃|😺|😸|😹|😻|😼|😽|🙀|😿|😾|🙈|🙉|🙊|💋|💌|💘|💝|💖|💗|💓|💞|💕|💟|❣️|💔|❤️|🧡|💛|💚|💙|💜|🤎|🖤|🤍|💯|💢|💥|💫|💦|💨|🕳️|💣|💬|👁️|👀|👅|👄|👂|👃|👶|👦|👧|👨|👩|🧑|👴|👵|🙍|🙎|🙅|🙆|💁|🙋|🙇|🤦|🤷|🧏|🧎|🧍|🧎|🏃|💃|🕺|🕴️|🗣️|👤|👥|🫂|👪|👨‍👩‍👦|👨‍👩‍👧|👨‍👩‍👧‍👦|👨‍👩‍👦‍👦|👨‍👩‍👧‍👧|👩‍👩‍👦|👩‍👩‍👧|👩‍👩‍👧‍👦|👩‍👩‍👦‍👦|👩‍👩‍👧‍👧|👨‍👨‍👦|👨‍👨‍👧|👨‍👨‍👧‍👦|👨‍👨‍👦‍👦|👨‍👨‍👧‍👧|👩‍👩‍👦|👩‍👩‍👧|👩‍👩‍👧‍👦|👩‍👩‍👦‍👦|👩‍👩‍👧‍👧|👨‍👦|👨‍👧|👩‍👦|👩‍👧|👶|👦|👧|👨|👩|🧑|👴|👵/u, message: 'Emoji are banned. Use text labels.' },
  { pattern: /side[- ]?stripe|stripe[- ]?left|stripe[- ]?right/i, message: 'Side stripes are banned. Use card elevation/border tokens.' },
  { pattern: /card.*shadow|shadow.*card/i, message: 'Card shadows are banned. Use elevation tokens.' },
  { pattern: /overflow\s*:\s*hidden.*card/i, message: 'Card overflow hidden for clipping is banned. Use proper layout.' },
];

function walk(dir) {
  let files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    // Skip ignored directories
    if (IGNORE_DIRS.some(ignored => full.includes(resolve(dir, ignored)))) continue;
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (!entry.startsWith('.')) {
        files.push(...walk(full));
      }
    } else if (EXTENSIONS.includes(extname(entry))) {
      files.push(full);
    }
  }
  return files;
}

const files = walk(ROOT);
let violations = 0;

for (const file of files) {
  // Only check files within our source directories
  const relPath = relative(ROOT, file);
  const isSourceFile = relPath.startsWith('packages/') || 
                       relPath.startsWith('apps/') || 
                       relPath.startsWith('tools/') ||
                       relPath.startsWith('scripts/') ||
                       relPath.startsWith('infra/');
  
  if (!isSourceFile) continue;
  
  const content = readFileSync(file, 'utf-8');
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const { pattern, message } of BANNED_PATTERNS) {
      if (pattern.test(line)) {
        console.log(`❌ ${relative(ROOT, file)}:${i + 1} — ${message}`);
        console.log(`   ${line.trim()}`);
        violations++;
      }
    }
  }
}

console.log('\n═══════════════════════════════════════════════════════════════');
if (violations === 0) {
  console.log('✅ DESIGN SCAN PASSED — No banned patterns found in source code');
  process.exit(0);
} else {
  console.log(`❌ DESIGN SCAN FAILED — ${violations} violation(s) in source code`);
  process.exit(1);
}