import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../common/errors/app-error.js';
import { ENV, type Env } from '../../config/env.js';

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

/**
 * Limit of the AI features per user, or per address for someone without a session. Call it only
 * right before calling the provider, so reading a saved result is free. Kept in memory: it
 * restarts with the API.
 */
@Injectable()
export class AiUsageLimiter {
  private readonly calls = new Map<string, number[]>();

  constructor(@Inject(ENV) private readonly env: Env) {}

  consume(requester: string, now = Date.now()): void {
    const today = (this.calls.get(requester) ?? []).filter((time) => now - time < DAY_MS);
    const lastMinute = today.filter((time) => now - time < MINUTE_MS);

    if (today.length >= this.env.AI_DAILY_LIMIT) {
      throw new AppError(
        'RATE_LIMITED',
        `Has llegado a tu límite de ${this.env.AI_DAILY_LIMIT} generaciones con IA por día. ` +
          'Lo ya generado sigue visible',
      );
    }
    if (lastMinute.length >= this.env.AI_RATE_LIMIT_PER_MINUTE) {
      throw new AppError(
        'RATE_LIMITED',
        'Has pedido muchas generaciones seguidas. Espera un minuto e inténtalo de nuevo',
      );
    }

    this.calls.set(requester, [...today, now]);
  }
}
