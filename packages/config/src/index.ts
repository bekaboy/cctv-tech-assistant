import { resolve } from 'path';
import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

loadDotenv({ path: resolve(process.cwd(), '.env') });

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  APP_NAME: z.string().default('CCTV Technician Assistant'),
  APP_VERSION: z.string().default('0.0.0-dev'),

  DATABASE_URL: z.string().url().startsWith('postgresql://'),
  REDIS_URL: z.string().url().startsWith('redis://'),

  S3_ENDPOINT: z.string().url(),
  S3_REGION: z.string().default('us-east-1'),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_PUBLIC_URL: z.string().url(),

  JWT_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL: z.string().default('30d'),
  JWT_ISSUER: z.string().default('cctv-tech-assistant'),
  JWT_AUDIENCE: z.string().default('cctv-mobile'),

  DEVICE_CHALLENGE_TTL: z.string().default('5m'),
  APP_LOCK_TIMEOUT_MS: z.coerce.number().int().positive().default(300000),

  SMTP_HOST: z.string().default('localhost'),
  SMTP_PORT: z.coerce.number().int().positive().default(1025),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().email().default('noreply@cctv-tech.local'),

  SMS_PROVIDER: z.enum(['mock', 'chapa', 'arifpay', 'twilio']).default('mock'),
  SMS_API_KEY: z.string().optional(),
  SMS_SENDER_ID: z.string().optional(),

  EQUIPMENT_SOURCE_REPO: z.string().default('ch-bas/cctv-camera-database'),
  EQUIPMENT_SOURCE_TAG: z.string().default('v2.38.0'),
  EQUIPMENT_SOURCE_COMMIT: z.string().default('41d32787190c409b3be7c9d5da59aaf0a3cf3908'),
  EQUIPMENT_IMPORT_DRY_RUN: z.coerce.boolean().default(true),

  PDF_WORKER_CONCURRENCY: z.coerce.number().int().positive().default(2),
  PDF_CHROMIUM_ARGS: z
    .string()
    .default('--no-sandbox --disable-setuid-sandbox --disable-dev-shm-usage'),
  PDF_METADATA_SCRUB: z.coerce.boolean().default(true),

  FEATURE_FLAGS: z
    .string()
    .default(
      'equipment-import,offline-sync,quote-pdf,coverage-design,commissioning,identification-qr'
    ),

  DEFAULT_LOCALE: z.enum(['en', 'am']).default('en'),
  SUPPORTED_LOCALES: z.string().default('en,am'),
  TIMEZONE: z.string().default('Africa/Addis_Ababa'),
  CURRENCY: z.literal('ETB'),
  UNITS: z.literal('metric'),

  EAS_PROJECT_ID: z.string().optional(),
  EXPO_OWNER: z.string().optional(),
  ANDROID_KEYSTORE_PATH: z.string().optional(),
  ANDROID_KEYSTORE_PASSWORD: z.string().optional(),
  ANDROID_KEY_ALIAS: z.string().optional(),
  ANDROID_KEY_PASSWORD: z.string().optional(),

  VITE_API_BASE_URL: z.string().url().default('http://localhost:3000'),
  VITE_WS_URL: z.string().url().default('ws://localhost:3000'),

  SENTRY_DSN: z.string().url().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('debug'),
});

export type Env = z.infer<typeof EnvSchema>;

let cachedEnv: Env | null = null;

export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;
  const result = EnvSchema.safeParse(process.env);
  if (!result.success) {
    console.error('❌ Invalid environment variables:');
    console.error(result.error.flatten().fieldErrors);
    process.exit(1);
  }
  cachedEnv = result.data;
  return cachedEnv;
}

export const env = getEnv();

export function getFeatureFlags(): string[] {
  return env.FEATURE_FLAGS.split(',')
    .map(f => f.trim())
    .filter(Boolean);
}

export function isFeatureEnabled(flag: string): boolean {
  return getFeatureFlags().includes(flag);
}

export const config = {
  app: {
    name: env.APP_NAME,
    version: env.APP_VERSION,
    env: env.NODE_ENV,
  },
  db: {
    url: env.DATABASE_URL,
  },
  redis: {
    url: env.REDIS_URL,
  },
  storage: {
    s3: {
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      bucket: env.S3_BUCKET,
      publicUrl: env.S3_PUBLIC_URL,
    },
  },
  auth: {
    jwtSecret: env.JWT_SECRET,
    accessTtl: env.JWT_ACCESS_TTL,
    refreshTtl: env.JWT_REFRESH_TTL,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
    deviceChallengeTtl: env.DEVICE_CHALLENGE_TTL,
    appLockTimeoutMs: env.APP_LOCK_TIMEOUT_MS,
  },
  email: {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
    from: env.SMTP_FROM,
  },
  sms: {
    provider: env.SMS_PROVIDER,
    apiKey: env.SMS_API_KEY,
    senderId: env.SMS_SENDER_ID,
  },
  equipment: {
    sourceRepo: env.EQUIPMENT_SOURCE_REPO,
    sourceTag: env.EQUIPMENT_SOURCE_TAG,
    sourceCommit: env.EQUIPMENT_SOURCE_COMMIT,
    dryRun: env.EQUIPMENT_IMPORT_DRY_RUN,
  },
  pdf: {
    workerConcurrency: env.PDF_WORKER_CONCURRENCY,
    chromiumArgs: env.PDF_CHROMIUM_ARGS.split(' ').filter(Boolean),
    metadataScrub: env.PDF_METADATA_SCRUB,
  },
  features: getFeatureFlags(),
  i18n: {
    defaultLocale: env.DEFAULT_LOCALE,
    supportedLocales: env.SUPPORTED_LOCALES.split(',').map(l => l.trim()),
    timezone: env.TIMEZONE,
    currency: env.CURRENCY,
    units: env.UNITS,
  },
  mobile: {
    easProjectId: env.EAS_PROJECT_ID,
    expoOwner: env.EXPO_OWNER,
    androidKeystorePath: env.ANDROID_KEYSTORE_PATH,
    androidKeystorePassword: env.ANDROID_KEYSTORE_PASSWORD,
    androidKeyAlias: env.ANDROID_KEY_ALIAS,
    androidKeyPassword: env.ANDROID_KEY_PASSWORD,
  },
  admin: {
    apiBaseUrl: env.VITE_API_BASE_URL,
    wsUrl: env.VITE_WS_URL,
  },
  monitoring: {
    sentryDsn: env.SENTRY_DSN,
    logLevel: env.LOG_LEVEL,
  },
};

export default config;
