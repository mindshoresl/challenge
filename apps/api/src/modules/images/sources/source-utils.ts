import { Logger } from '@nestjs/common';
import { z, type ZodType } from 'zod';
import { AppError } from '../../../common/errors/app-error.js';

const logger = new Logger('NasaSources');

export function invalidResponse(): AppError {
  return new AppError('NASA_INVALID_RESPONSE', 'NASA devolvió una respuesta que no entendemos');
}

/** Validates the envelope. A response without the expected shape fails as a whole. */
export function parseResponse<T>(schema: ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) throw invalidResponse();
  return result.data;
}

/** Validates item by item: an invalid one is dropped and logged, the page survives. */
export function parseItems<T>(schema: ZodType<T>, items: unknown[], source: string): T[] {
  return items.flatMap((item) => {
    const result = schema.safeParse(item);
    if (result.success) return [result.data];

    logger.warn(`Item descartado de ${source}: ${z.prettifyError(result.error)}`);
    return [];
  });
}

export function toHttps(url: string): string {
  return url.replace(/^http:/, 'https:').replaceAll(' ', '%20');
}

/** The feeds send UTC dates, sometimes without the zone suffix. */
export function toDate(value: string | null | undefined): Date | null {
  if (!value) return null;

  const withZone = /T/.test(value) && !/(Z|[+-]\d{2}:?\d{2})$/.test(value) ? `${value}Z` : value;
  const date = new Date(withZone);
  return Number.isNaN(date.getTime()) ? null : date;
}
