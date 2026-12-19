import { SetMetadata, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export const NASA_THROTTLER = 'nasa';
const NASA_RATE_LIMITED = 'nasaRateLimited';

/** Applies the search limit to a route that may end up calling NASA. */
export const NasaRateLimited = () => SetMetadata(NASA_RATE_LIMITED, true);

const reflector = new Reflector();

export function skipUnlessNasaRateLimited(context: ExecutionContext): boolean {
  return !reflector.get<boolean | undefined>(NASA_RATE_LIMITED, context.getHandler());
}
