import { Draft202012Validator } from 'jsonschema';

export interface ValidationResult {
  valid: boolean;
  errors: Array<{
    instancePath: string;
    message: string;
    keyword: string;
  }>;
}

export function validateSchema(data: unknown[], schema: object): ValidationResult {
  const validator = new Draft202012Validator(schema);
  const errors: ValidationResult['errors'] = [];

  for (let i = 0; i < data.length; i++) {
    const result = validator.validate(data[i]);
    if (!result.valid) {
      for (const err of result.errors) {
        errors.push({
          instancePath: err.instancePath || `(record ${i})`,
          message: err.message,
          keyword: err.name || 'unknown',
        });
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateRecord(record: unknown, schema: object): ValidationResult {
  const validator = new Draft202012Validator(schema);
  const result = validator.validate(record);
  const errors: ValidationResult['errors'] = [];

  if (!result.valid) {
    for (const err of result.errors) {
      errors.push({
        instancePath: err.instancePath || 'root',
        message: err.message,
        keyword: err.name || 'unknown',
      });
    }
  }

  return { valid: errors.length === 0, errors };
}