import type { FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { z } from 'zod';

/** For a `queryFn` where a 404 means there is nothing yet, which is not an error. */
export function nullWhenMissing<T>(
  result: { data?: unknown; error?: FetchBaseQueryError },
  schema: z.ZodType<T>,
): { data: T | null } | { error: FetchBaseQueryError } {
  if (result.error) {
    return result.error.status === 404 ? { data: null } : { error: result.error };
  }
  return { data: schema.parse(result.data) };
}
