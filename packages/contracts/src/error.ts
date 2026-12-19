import { z } from 'zod';

export const errorCodeSchema = z.enum([
  'VALIDATION_ERROR',
  'UNAUTHENTICATED',
  'NOT_FOUND',
  'CONFLICT',
  'RATE_LIMITED',
  'AI_INVALID_RESPONSE',
  'NASA_INVALID_RESPONSE',
  'NASA_UNAVAILABLE',
  'AI_UNAVAILABLE',
  'AI_QUOTA_EXCEEDED',
  'INTERNAL_ERROR',
]);

export const errorDetailSchema = z.object({
  path: z.string(),
  message: z.string(),
});

export const errorResponseSchema = z.object({
  error: z.object({
    code: errorCodeSchema,
    message: z.string(),
    details: z.array(errorDetailSchema),
    requestId: z.string(),
  }),
});

export type ErrorCode = z.infer<typeof errorCodeSchema>;
export type ErrorDetail = z.infer<typeof errorDetailSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
