import Ajv2020, { type ErrorObject } from 'ajv/dist/2020';

export interface ValidationResult {
  valid: boolean;
  errors: Array<{
    instancePath: string;
    message: string;
    keyword: string;
  }>;
}

function toResult(errors: ErrorObject[] | null | undefined): ValidationResult {
  if (!errors || errors.length === 0) return { valid: true, errors: [] };
  return {
    valid: false,
    errors: errors.map(error => ({
      instancePath: error.instancePath || 'root',
      message: error.message ?? 'invalid value',
      keyword: error.keyword,
    })),
  };
}

export function validateSchema(data: unknown[], schema: object): ValidationResult {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);
  const errors: ValidationResult['errors'] = [];

  for (let index = 0; index < data.length; index += 1) {
    if (validate(data[index])) continue;
    const result = toResult(validate.errors);
    for (const error of result.errors) {
      errors.push({
        ...error,
        instancePath: error.instancePath === 'root' ? `(record ${index})` : error.instancePath,
      });
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateRecord(record: unknown, schema: object): ValidationResult {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  return toResult(ajv.compile(schema)(record) ? null : ajv.errors);
}
