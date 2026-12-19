import { Injectable } from '@nestjs/common';
import { AppError } from '../../../common/errors/app-error.js';
import { invalidResponse } from './source-utils.js';

const TIMEOUT_MS = 10_000;
const ATTEMPTS = 2;

@Injectable()
export class NasaHttpClient {
  /** Retries once on network failures and 5xx. */
  async getJson(url: string): Promise<unknown> {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      let response: Response;
      try {
        response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      } catch {
        continue;
      }

      if (response.status >= 500) continue;
      if (!response.ok) break;

      try {
        return await response.json();
      } catch {
        throw invalidResponse();
      }
    }

    throw new AppError('NASA_UNAVAILABLE', 'NASA no responde. Inténtalo de nuevo en un momento');
  }
}
