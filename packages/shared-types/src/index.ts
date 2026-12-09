import { z } from 'zod';

/**
 * Brand a schema with a stable type name. Zod brands are erased at runtime;
 * the name only exists in the TypeScript type to stop raw numbers/strings
 * from crossing a domain boundary.
 */
function createBrandedType<T extends z.ZodTypeAny, B extends string>(schema: T, _brand: B) {
  return schema.brand<B>();
}

export const OrganizationId = z.string().uuid().brand<'OrganizationId'>();
export type OrganizationId = z.infer<typeof OrganizationId>;

export const UserId = z.string().uuid().brand<'UserId'>();
export type UserId = z.infer<typeof UserId>;

export const JobId = z.string().uuid().brand<'JobId'>();
export type JobId = z.infer<typeof JobId>;

export const StageId = z.string().uuid().brand<'StageId'>();
export type StageId = z.infer<typeof StageId>;

export const EquipmentId = z.string().uuid().brand<'EquipmentId'>();
export type EquipmentId = z.infer<typeof EquipmentId>;

export const CameraId = z.string().uuid().brand<'CameraId'>();
export type CameraId = z.infer<typeof CameraId>;

export const RecorderId = z.string().uuid().brand<'RecorderId'>();
export type RecorderId = z.infer<typeof RecorderId>;

export const DesignId = z.string().uuid().brand<'DesignId'>();
export type DesignId = z.infer<typeof DesignId>;

export const QuoteId = z.string().uuid().brand<'QuoteId'>();
export type QuoteId = z.infer<typeof QuoteId>;

export const CommissionId = z.string().uuid().brand<'CommissionId'>();
export type CommissionId = z.infer<typeof CommissionId>;

export const HandoverId = z.string().uuid().brand<'HandoverId'>();
export type HandoverId = z.infer<typeof HandoverId>;

export const MaintenanceId = z.string().uuid().brand<'MaintenanceId'>();
export type MaintenanceId = z.infer<typeof MaintenanceId>;

export const FileId = z.string().uuid().brand<'FileId'>();
export type FileId = z.infer<typeof FileId>;

export const SyncOpId = z.string().uuid().brand<'SyncOpId'>();
export type SyncOpId = z.infer<typeof SyncOpId>;

export const DeviceId = z.string().uuid().brand<'DeviceId'>();
export type DeviceId = z.infer<typeof DeviceId>;

export const IdempotencyKey = z.string().min(32).max(64).brand<'IdempotencyKey'>();
export type IdempotencyKey = z.infer<typeof IdempotencyKey>;

export const MoneyMinor = createBrandedType(z.number().int().nonnegative(), 'MoneyMinor');
export type MoneyMinor = z.infer<typeof MoneyMinor>;

export const EtbCents = MoneyMinor;

export const LengthMm = createBrandedType(z.number().positive(), 'LengthMm');
export type LengthMm = z.infer<typeof LengthMm>;

export const LengthM = createBrandedType(z.number().positive(), 'LengthM');
export type LengthM = z.infer<typeof LengthM>;

export const WeightG = createBrandedType(z.number().nonnegative(), 'WeightG');
export type WeightG = z.infer<typeof WeightG>;

export const TemperatureC = createBrandedType(z.number(), 'TemperatureC');
export type TemperatureC = z.infer<typeof TemperatureC>;

export const Megapixels = createBrandedType(z.number().positive(), 'Megapixels');
export type Megapixels = z.infer<typeof Megapixels>;

export const BandwidthMbps = createBrandedType(z.number().positive(), 'BandwidthMbps');
export type BandwidthMbps = z.infer<typeof BandwidthMbps>;

export const StorageTb = createBrandedType(z.number().positive(), 'StorageTb');
export type StorageTb = z.infer<typeof StorageTb>;

export const PowerWatts = createBrandedType(z.number().nonnegative(), 'PowerWatts');
export type PowerWatts = z.infer<typeof PowerWatts>;

export const VoltageV = createBrandedType(z.number().positive(), 'VoltageV');
export type VoltageV = z.infer<typeof VoltageV>;

export const FocalLengthMm = createBrandedType(z.number().positive(), 'FocalLengthMm');
export type FocalLengthMm = z.infer<typeof FocalLengthMm>;

export const FieldOfViewDeg = createBrandedType(z.number().positive().max(180), 'FieldOfViewDeg');
export type FieldOfViewDeg = z.infer<typeof FieldOfViewDeg>;

export const IpRating = createBrandedType(z.string().regex(/^IP[0-6][0-9]$/), 'IpRating');
export type IpRating = z.infer<typeof IpRating>;

export const IkRating = createBrandedType(z.string().regex(/^IK(0[0-9]|1[0-1])$/), 'IkRating');
export type IkRating = z.infer<typeof IkRating>;

export const IsoDateTime = createBrandedType(z.string().datetime({ offset: true }), 'IsoDateTime');
export type IsoDateTime = z.infer<typeof IsoDateTime>;

export const IsoDate = createBrandedType(z.string().date(), 'IsoDate');
export type IsoDate = z.infer<typeof IsoDate>;

export const LocaleCode = createBrandedType(z.enum(['en', 'am']), 'LocaleCode');
export type LocaleCode = z.infer<typeof LocaleCode>;

export const CurrencyCode = createBrandedType(z.literal('ETB'), 'CurrencyCode');
export type CurrencyCode = z.infer<typeof CurrencyCode>;

export const Timezone = createBrandedType(z.literal('Africa/Addis_Ababa'), 'Timezone');
export type Timezone = z.infer<typeof Timezone>;

export const JobStage = z.enum([
  'lead',
  'survey',
  'design',
  'quote',
  'install',
  'commission',
  'handover',
  'maintain',
]);
export type JobStage = z.infer<typeof JobStage>;

export const JobStatus = z.enum(['draft', 'active', 'on_hold', 'completed', 'cancelled']);
export type JobStatus = z.infer<typeof JobStatus>;

export const EntityType = z.enum([
  'job',
  'stage',
  'survey',
  'design',
  'quote',
  'commission',
  'handover',
  'maintenance',
  'equipment',
  'file',
  'user',
  'organization',
]);
export type EntityType = z.infer<typeof EntityType>;

export const OperationType = z.enum(['upsert', 'delete']);
export type OperationType = z.infer<typeof OperationType>;

export const ConflictResolution = z.enum(['server_wins', 'client_wins', 'manual', 'merge']);
export type ConflictResolution = z.infer<typeof ConflictResolution>;

export const VerificationState = z.enum([
  'imported',
  'source_checked',
  'curator_verified',
  'conflicting',
  'deprecated',
]);
export type VerificationState = z.infer<typeof VerificationState>;

export const EquipmentType = z.enum(['camera', 'recorder']);
export type EquipmentType = z.infer<typeof EquipmentType>;

export const CameraType = z.enum([
  'bullet',
  'dome',
  'turret',
  'ptz',
  'dual-lens',
  'fisheye',
  'covert',
  'box',
  'panoramic',
  'floodlight',
  'doorbell',
]);
export type CameraType = z.infer<typeof CameraType>;

export const RecorderKind = z.enum(['nvr', 'dvr', 'hybrid']);
export type RecorderKind = z.infer<typeof RecorderKind>;

export const Connectivity = z.enum(['wifi', 'ethernet', '4g', '5g', 'coax']);
export type Connectivity = z.infer<typeof Connectivity>;

export const PowerSource = z.enum(['poe', 'dc', 'usb', 'battery', 'solar', 'ac-mains']);
export type PowerSource = z.infer<typeof PowerSource>;

export const CloudDependency = z.enum(['local', 'cloud-optional', 'cloud-required']);
export type CloudDependency = z.infer<typeof CloudDependency>;

export const EquipmentStatus = z.enum(['available', 'announced', 'discontinued']);
export type EquipmentStatus = z.infer<typeof EquipmentStatus>;

export const CompatibilityState = z.enum([
  'documented_compatible',
  'likely_compatible_test_required',
  'known_limitation',
  'insufficient_data',
]);
export type CompatibilityState = z.infer<typeof CompatibilityState>;

export const SourceType = z.enum(['manufacturer', 'distributor', 'community', 'empirical']);
export type SourceType = z.infer<typeof SourceType>;

export const FileStatus = z.enum(['pending', 'available', 'quarantined', 'deleted']);
export type FileStatus = z.infer<typeof FileStatus>;

export const FilePurpose = z.enum([
  'photo',
  'signature',
  'floor_plan',
  'report',
  'certificate',
  'other',
]);
export type FilePurpose = z.infer<typeof FilePurpose>;

export const AuditAction = z.enum([
  'create',
  'update',
  'delete',
  'stage_transition',
  'approve',
  'reject',
  'sync_conflict',
  'login',
  'logout',
  'device_register',
  'export',
]);
export type AuditAction = z.infer<typeof AuditAction>;

export const SyncStatus = z.enum(['pending', 'processing', 'completed', 'failed', 'conflict']);
export type SyncStatus = z.infer<typeof SyncStatus>;

export const AppLockState = z.enum(['unlocked', 'locked', 'biometric_required']);
export type AppLockState = z.infer<typeof AppLockState>;

export const MoneySchema = z.object({
  minor: MoneyMinor,
  currency: CurrencyCode,
});

export const MoneyInputSchema = z.object({
  amount: z.number().nonnegative(),
  currency: CurrencyCode.default('ETB'),
});

export function toMinor(input: z.infer<typeof MoneyInputSchema>): MoneyMinor {
  return Math.round(input.amount * 100) as MoneyMinor;
}

export function fromMinor(minor: MoneyMinor): { amount: number; currency: CurrencyCode } {
  return { amount: minor / 100, currency: CurrencyCode.parse('ETB') };
}

export const DimensionsSchema = z.object({
  width: LengthMm.optional(),
  height: LengthMm.optional(),
  depth: LengthMm.optional(),
  diameter: LengthMm.optional(),
  unit: z.literal('mm'),
});

export type Dimensions = z.infer<typeof DimensionsSchema>;

export const RangeSchema = z.object({
  min: z.number(),
  max: z.number(),
  unit: z.string(),
});

export type Range<T extends z.ZodNumber> = {
  min: z.infer<T>;
  max: z.infer<T>;
  unit: string;
};

export const AddressSchema = z.object({
  country: z.string().default('Ethiopia'),
  region: z.string().optional(),
  zone: z.string().optional(),
  woreda: z.string().optional(),
  city: z.string().optional(),
  street: z.string().optional(),
  building: z.string().optional(),
  floor: z.string().optional(),
  room: z.string().optional(),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
});

export type Address = z.infer<typeof AddressSchema>;

export const PaginationSchema = z.object({
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().max(100).default(20),
});

export type Pagination = z.infer<typeof PaginationSchema>;

export const SortSchema = z.object({
  field: z.string(),
  direction: z.enum(['asc', 'desc']).default('asc'),
});

export type Sort = z.infer<typeof SortSchema>;

export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.unknown()).optional(),
  traceId: z.string().uuid().optional(),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;

export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    data: dataSchema,
    meta: z.object({
      traceId: z.string().uuid(),
      timestamp: IsoDateTime,
    }),
  });

export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  });

export { z };
