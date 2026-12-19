import { useState } from 'react';
import type { z } from 'zod';

type Values = Record<string, string>;
export type FieldErrors<T extends Values> = Partial<Record<keyof T & string, string>>;

/**
 * Form state validated with the same Zod schema the API uses.
 * Errors show per field: after leaving it, and for all fields when submitting.
 */
export function useSchemaForm<T extends Values>(schema: z.ZodType<T, T>, initial: T) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<FieldErrors<T>>({});

  function issuesOf(candidate: T): FieldErrors<T> {
    const result = schema.safeParse(candidate);
    const found: FieldErrors<T> = {};
    if (result.success) return found;

    for (const issue of result.error.issues) {
      const field = String(issue.path[0]) as keyof T & string;
      found[field] ??= issue.message;
    }

    return found;
  }

  return {
    values,
    errors,
    setField(field: keyof T & string, value: string) {
      setValues((current) => ({ ...current, [field]: value }));
      // An error is cleared as soon as the person edits that field.
      setErrors((current) => ({ ...current, [field]: undefined }));
    },
    validateField(field: keyof T & string) {
      setErrors((current) => ({ ...current, [field]: issuesOf(values)[field] }));
    },
    /** Returns the parsed values, or `null` after showing every error. */
    validate(): T | null {
      const result = schema.safeParse(values);
      if (result.success) {
        setErrors({});
        return result.data;
      }

      setErrors(issuesOf(values));
      return null;
    },
    setFieldErrors(fields: Record<string, string>) {
      setErrors(fields as FieldErrors<T>);
    },
  };
}
