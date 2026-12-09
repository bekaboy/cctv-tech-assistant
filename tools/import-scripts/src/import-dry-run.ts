import * as crypto from 'crypto';
import { createWriteStream } from 'fs';
import * as fs from 'fs/promises';
import * as path from 'path';
import axios from 'axios';
import { config } from '@cctv/config';
import { PrismaClient } from '@cctv/db-schema/client';

const prisma = new PrismaClient();

interface SourceRef {
  url?: string;
}

interface CameraRecord {
  id: string;
  brand: string;
  model: string;
  sources?: SourceRef[];
}

interface NvrRecord {
  id: string;
  brand: string;
  model: string;
  sources?: SourceRef[];
}

interface ReleaseAsset {
  name: string;
  browser_download_url: string;
}

interface ReleaseMetadata {
  schema_version: number;
  version: string;
  tag: string;
  commit_sha: string;
  commit_date: string;
  generated_at: string;
  repository: string;
  release_url: string;
  camera_count: number;
  recorder_count: number;
  files: Array<{
    name: string;
    bytes: number;
    sha256: string;
  }>;
}

interface ImportManifest {
  sourceRepo: string;
  sourceTag: string;
  sourceCommit: string;
  assetName: string;
  assetSha256: string;
  downloadedAt: string;
  recordCounts: Record<string, number>;
  validationSummary: Record<string, unknown>;
  quarantineCount: number;
  publishedVersion?: string;
  actor: string;
  status: string;
}

const RELEASE_BASE_URL = 'https://github.com/ch-bas/cctv-camera-database/releases/download';
const REPO_BASE_URL = 'https://raw.githubusercontent.com/ch-bas/cctv-camera-database';

async function downloadFile(url: string, destPath: string, expectedSha256?: string): Promise<void> {
  console.log(`Downloading ${url}...`);
  const response = await axios.get(url, { responseType: 'stream' });
  const writer = createWriteStream(destPath);
  response.data.pipe(writer);
  await new Promise<void>((resolve, reject) => {
    writer.on('finish', resolve);
    writer.on('error', reject);
  });

  if (expectedSha256) {
    const hash = crypto.createHash('sha256');
    const data = await fs.readFile(destPath);
    hash.update(data);
    const actual = hash.digest('hex');
    if (actual !== expectedSha256) {
      throw new Error(
        `SHA-256 mismatch for ${destPath}: expected ${expectedSha256}, got ${actual}`
      );
    }
    console.log(`✓ Verified SHA-256 for ${destPath}`);
  }
}

async function fetchReleaseMetadata(tag: string): Promise<ReleaseMetadata> {
  const url = `https://api.github.com/repos/ch-bas/cctv-camera-database/releases/tags/${tag}`;
  const response = await axios.get(url, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  const release = response.data as { assets?: ReleaseAsset[] };
  const asset = release.assets?.find(candidate => candidate.name === 'release-metadata.json');
  if (!asset) throw new Error('release-metadata.json not found in release');
  const metaResponse = await axios.get(asset.browser_download_url);
  return metaResponse.data;
}

async function runDryRun(): Promise<void> {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('CH-BAS Equipment Import — Dry Run');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const env = config.equipment;
  console.log(`Source: ${env.sourceRepo}@${env.sourceTag}`);
  console.log(`Commit: ${env.sourceCommit}`);
  console.log(`Dry run: ${env.dryRun ? 'YES' : 'NO'}\n`);

  // Fetch release metadata
  const metadata = await fetchReleaseMetadata(env.sourceTag);
  console.log(
    `Release metadata: ${metadata.version} (${metadata.camera_count} cameras, ${metadata.recorder_count} recorders)`
  );

  // Create temp directory
  const tempDir = path.join(process.cwd(), '.tmp', 'import', env.sourceTag);
  await fs.mkdir(tempDir, { recursive: true });

  // Download and verify assets
  for (const file of metadata.files) {
    const url = `${RELEASE_BASE_URL}/${env.sourceTag}/${file.name}`;
    const dest = path.join(tempDir, file.name);
    await downloadFile(url, dest, file.sha256);
  }

  // Download pinned schema files
  const schemaDir = path.join(tempDir, 'schema');
  await fs.mkdir(schemaDir, { recursive: true });
  for (const schemaFile of ['camera.schema.json', 'nvr.schema.json']) {
    const url = `${REPO_BASE_URL}/${env.sourceCommit}/schema/${schemaFile}`;
    const dest = path.join(schemaDir, schemaFile);
    await downloadFile(url, dest);
  }

  console.log('\n✓ All assets downloaded and verified');

  // Parse and validate cameras.json
  const camerasPath = path.join(tempDir, 'cameras.json');
  const camerasData = await fs.readFile(camerasPath, 'utf-8');
  const cameras = JSON.parse(camerasData) as CameraRecord[];
  console.log(`\nParsed ${cameras.length} camera records`);

  // Parse and validate nvrs.json
  const nvrsPath = path.join(tempDir, 'nvrs.json');
  const nvrsData = await fs.readFile(nvrsPath, 'utf-8');
  const nvrs = JSON.parse(nvrsData) as NvrRecord[];
  console.log(`Parsed ${nvrs.length} recorder records`);

  // Validate counts match metadata
  if (cameras.length !== metadata.camera_count) {
    throw new Error(
      `Camera count mismatch: JSON has ${cameras.length}, metadata says ${metadata.camera_count}`
    );
  }
  if (nvrs.length !== metadata.recorder_count) {
    throw new Error(
      `Recorder count mismatch: JSON has ${nvrs.length}, metadata says ${metadata.recorder_count}`
    );
  }
  console.log('✓ Record counts match release metadata');

  // Validate ID uniqueness
  const cameraIds = new Set(cameras.map(camera => camera.id));
  const nvrIds = new Set(nvrs.map(nvr => nvr.id));
  if (cameraIds.size !== cameras.length) {
    throw new Error('Duplicate camera IDs found');
  }
  if (nvrIds.size !== nvrs.length) {
    throw new Error('Duplicate recorder IDs found');
  }
  console.log('✓ All IDs are unique within entity type');

  // Check for namespace collisions
  const collisions = [...cameraIds].filter(id => nvrIds.has(id));
  if (collisions.length > 0) {
    console.log(`⚠ Namespace collisions found: ${collisions.join(', ')}`);
    console.log('  These will be namespaced as camera:<id> and recorder:<id>');
  }

  // Validate against schemas
  const cameraSchema = JSON.parse(
    await fs.readFile(path.join(schemaDir, 'camera.schema.json'), 'utf-8')
  );
  const nvrSchema = JSON.parse(await fs.readFile(path.join(schemaDir, 'nvr.schema.json'), 'utf-8'));

  const { validateSchema } = await import('./schema-validator');
  const cameraValidation = validateSchema(cameras, cameraSchema);
  const nvrValidation = validateSchema(nvrs, nvrSchema);

  console.log(`\nSchema validation:`);
  console.log(
    `  Cameras: ${cameraValidation.valid ? 'PASS' : 'FAIL'} (${cameraValidation.errors.length} errors)`
  );
  console.log(
    `  NVRs: ${nvrValidation.valid ? 'PASS' : 'FAIL'} (${nvrValidation.errors.length} errors)`
  );

  if (!cameraValidation.valid) {
    console.log('\nCamera schema errors (first 10):');
    for (const err of cameraValidation.errors.slice(0, 10)) {
      console.log(`  - ${err.instancePath || 'root'}: ${err.message}`);
    }
  }

  // Check provenance
  const camerasWithoutSources = cameras.filter(
    camera => !camera.sources || camera.sources.length === 0
  );
  const nvrsWithoutSources = nvrs.filter(nvr => !nvr.sources || nvr.sources.length === 0);
  console.log(`\nProvenance:`);
  console.log(`  Cameras without sources: ${camerasWithoutSources.length}`);
  console.log(`  NVRs without sources: ${nvrsWithoutSources.length}`);

  // Check for duplicate brand+model
  const cameraBrandModel = new Map<string, number>();
  for (const cam of cameras) {
    const key = `${cam.brand.toLowerCase()}|${cam.model.toLowerCase()}`;
    cameraBrandModel.set(key, (cameraBrandModel.get(key) || 0) + 1);
  }
  const duplicates = [...cameraBrandModel.entries()].filter(([, count]) => count > 1);
  console.log(`\nDuplicate brand+model groups: ${duplicates.length}`);
  for (const [key, count] of duplicates.slice(0, 5)) {
    console.log(`  - ${key}: ${count} records`);
  }

  // Record counts for manifest
  const recordCounts = {
    cameras: cameras.length,
    nvrs: nvrs.length,
    brands: new Set(cameras.map(camera => camera.brand.toLowerCase())).size,
    nvrBrands: new Set(nvrs.map(nvr => nvr.brand.toLowerCase())).size,
  };

  const validationSummary = {
    cameraSchemaValid: cameraValidation.valid,
    cameraSchemaErrors: cameraValidation.errors.length,
    nvrSchemaValid: nvrValidation.valid,
    nvrSchemaErrors: nvrValidation.errors.length,
    namespaceCollisions: collisions.length,
    camerasWithoutSources: camerasWithoutSources.length,
    nvrsWithoutSources: nvrsWithoutSources.length,
    duplicateBrandModelGroups: duplicates.length,
  };

  const manifest: ImportManifest = {
    sourceRepo: env.sourceRepo,
    sourceTag: env.sourceTag,
    sourceCommit: env.sourceCommit,
    assetName: 'cameras.json',
    assetSha256: metadata.files.find(f => f.name === 'cameras.json')?.sha256 || '',
    downloadedAt: new Date().toISOString(),
    recordCounts,
    validationSummary,
    quarantineCount:
      camerasWithoutSources.length +
      nvrsWithoutSources.length +
      duplicates.length +
      collisions.length,
    actor: 'import-script',
    status: env.dryRun ? 'dry_run_completed' : 'validated',
  };

  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('DRY RUN COMPLETE');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`Status: ${manifest.status}`);
  console.log(`Quarantine count: ${manifest.quarantineCount}`);
  console.log(`Record counts:`, recordCounts);
  console.log(`Validation:`, validationSummary);

  if (!env.dryRun) {
    console.log('\n⚠ This was a dry run. Set EQUIPMENT_IMPORT_DRY_RUN=false to execute import.');
  }

  await prisma.$disconnect();
}

runDryRun().catch(async error => {
  console.error('❌ Import failed:', error);
  await prisma.$disconnect();
  process.exit(1);
});
