#!/usr/bin/env node
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const mobileRoot = path.join(repoRoot, 'apps/mobile');
const screensDir = path.join(mobileRoot, 'src/screens');
const evidenceDir = path.join(repoRoot, 'docs/evidence');

type JsonObject = Record<string, unknown>;

async function readJson(file: string): Promise<JsonObject> {
  return JSON.parse(await readFile(file, 'utf8')) as JsonObject;
}

async function pathExists(target: string): Promise<boolean> {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

async function countFiles(dir: string): Promise<number> {
  try {
    const entries = await readdir(dir, { withFileTypes: true, recursive: true });
    return entries.filter(entry => entry.isFile()).length;
  } catch {
    return 0;
  }
}

async function projectStatus() {
  const appJson = await readJson(path.join(mobileRoot, 'app.json'));
  const pkg = await readJson(path.join(mobileRoot, 'package.json'));
  const config = (appJson.expo ?? appJson) as JsonObject;
  const android = (config.android ?? {}) as JsonObject;
  const extra = (config.extra ?? {}) as JsonObject;
  const eas = (extra.eas ?? {}) as JsonObject;
  const dependencies = (pkg.dependencies ?? {}) as Record<string, string>;

  return {
    app: {
      name: config.name,
      slug: config.slug,
      version: config.version,
      androidPackage: android.package,
      androidPermissions: android.permissions ?? [],
      plugins: config.plugins ?? [],
      easProjectId: eas.projectId ?? null,
    },
    expoSdk: dependencies.expo ?? null,
    scripts: pkg.scripts ?? {},
    implementation: {
      navigation: Boolean(dependencies['expo-router'] ?? dependencies['@react-navigation/native']),
      apiApp: await pathExists(path.join(repoRoot, 'apps/api')),
      adminSourceFiles: await countFiles(path.join(repoRoot, 'apps/admin/src')),
      mobileSourceFiles: await countFiles(path.join(repoRoot, 'apps/mobile/src')),
    },
    notes: [
      'Piece 0 is a reference Today screen, not a complete job flow.',
      'No API, admin UI, persistence, auth, or QR flow is implemented.',
      'A signed Android APK has not been produced.',
    ],
  };
}

async function listScreens() {
  const entries = await readdir(screensDir, { withFileTypes: true });
  const screens = await Promise.all(
    entries
      .filter(entry => entry.isFile() && entry.name.endsWith('.tsx'))
      .map(async entry => {
        const file = path.join(screensDir, entry.name);
        const source = await readFile(file, 'utf8');
        const info = await stat(file);
        const exports = [...source.matchAll(/export\s+(?:default\s+)?function\s+(\w+)/g)].map(
          match => match[1]
        );
        return {
          file: path.relative(repoRoot, file),
          bytes: info.size,
          exports,
        };
      })
  );

  return {
    directory: path.relative(repoRoot, screensDir),
    screens: screens.sort((a, b) => a.file.localeCompare(b.file)),
  };
}

function resolveScreen(file: string): string {
  if (path.basename(file) !== file) {
    throw new Error('The file argument must be a bare screen filename, not a path.');
  }
  if (path.extname(file) !== '.tsx') {
    throw new Error('Only .tsx screen files can be read.');
  }

  const resolved = path.resolve(screensDir, file);
  if (!resolved.startsWith(`${screensDir}${path.sep}`)) {
    throw new Error('Resolved path escapes the screens directory.');
  }
  return resolved;
}

async function readScreen(file: string) {
  const resolved = resolveScreen(file);
  const source = await readFile(resolved, 'utf8');
  return {
    file: path.relative(repoRoot, resolved),
    characters: source.length,
    source,
  };
}

async function navigationStatus() {
  const pkg = await readJson(path.join(mobileRoot, 'package.json'));
  const dependencies = (pkg.dependencies ?? {}) as Record<string, string>;
  const appSource = await readFile(path.join(mobileRoot, 'App.tsx'), 'utf8').catch(() => '');
  const hasContainer = appSource.includes('NavigationContainer');
  const hasRouter = Boolean(dependencies['expo-router']);

  return {
    expoRouterInstalled: hasRouter,
    reactNavigationInstalled: Boolean(dependencies['@react-navigation/native']),
    navigationContainerInApp: hasContainer,
    navigationImplemented: hasRouter || hasContainer,
    note:
      hasRouter || hasContainer
        ? 'A navigation dependency or container exists. Verify routes and screens before claiming a flow works.'
        : 'No navigation is wired. Piece 0 renders a single Today screen.',
  };
}

async function pngSize(file: string): Promise<{ width: number; height: number } | null> {
  const buffer = await readFile(file);
  if (buffer.length < 24 || buffer.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

async function listEvidence() {
  const relativeFiles = await readdir(evidenceDir, { recursive: true });
  const pngs = relativeFiles.filter(file => file.endsWith('.png'));

  const evidence = await Promise.all(
    pngs.map(async relative => {
      const file = path.join(evidenceDir, relative);
      const info = await stat(file);
      return {
        file: path.relative(repoRoot, file),
        bytes: info.size,
        modified: info.mtime.toISOString(),
        dimensions: await pngSize(file),
      };
    })
  );

  return {
    directory: path.relative(repoRoot, evidenceDir),
    screenshots: evidence.sort((a, b) => a.file.localeCompare(b.file)),
  };
}

function jsonContent(value: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }] };
}

const server = new McpServer({
  name: 'cctv-expo-preview',
  version: '0.1.0',
});

server.registerTool(
  'expo_project_status',
  {
    title: 'Expo project status',
    description:
      'Read-only summary of the Expo app config, SDK, scripts, and which implementation surfaces exist.',
    inputSchema: {},
  },
  async () => jsonContent(await projectStatus())
);

server.registerTool(
  'list_screens',
  {
    title: 'List screens',
    description:
      'List .tsx screens under apps/mobile/src/screens with size and exported functions.',
    inputSchema: {},
  },
  async () => jsonContent(await listScreens())
);

server.registerTool(
  'read_screen',
  {
    title: 'Read screen source',
    description:
      'Read one screen from apps/mobile/src/screens. The filename must be a bare .tsx name.',
    inputSchema: {
      file: z.string().describe('Bare screen filename, for example TodayScreen.tsx'),
    },
  },
  async ({ file }) => jsonContent(await readScreen(file))
);

server.registerTool(
  'navigation_status',
  {
    title: 'Navigation status',
    description:
      'Report whether expo-router or React Navigation is installed and wired in App.tsx.',
    inputSchema: {},
  },
  async () => jsonContent(await navigationStatus())
);

server.registerTool(
  'list_evidence',
  {
    title: 'List screenshot evidence',
    description: 'List PNG evidence under docs/evidence with byte size and real pixel dimensions.',
    inputSchema: {},
  },
  async () => jsonContent(await listEvidence())
);

await server.connect(new StdioServerTransport());
