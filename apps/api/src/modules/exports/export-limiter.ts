import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../common/errors/app-error.js';
import { ENV, type Env } from '../../config/env.js';

const HOUR_MS = 60 * 60_000;

/**
 * One export at a time and a few per hour, per user: drawing a PDF is the heaviest work of
 * the API. Kept in memory: it restarts with the API.
 */
@Injectable()
export class ExportLimiter {
  private readonly running = new Set<string>();
  private readonly started = new Map<string, number[]>();

  constructor(@Inject(ENV) private readonly env: Env) {}

  /** Call the returned function when the export ends, whatever the result. */
  start(userId: string, now = Date.now()): () => void {
    if (this.running.has(userId)) {
      throw new AppError('RATE_LIMITED', 'Ya se está generando un PDF. Espera a que termine');
    }

    const recent = (this.started.get(userId) ?? []).filter((time) => now - time < HOUR_MS);
    if (recent.length >= this.env.EXPORT_RATE_LIMIT_PER_HOUR) {
      throw new AppError(
        'RATE_LIMITED',
        `Puedes exportar hasta ${this.env.EXPORT_RATE_LIMIT_PER_HOUR} PDF por hora. Inténtalo más tarde`,
      );
    }

    this.started.set(userId, [...recent, now]);
    this.running.add(userId);
    return () => this.running.delete(userId);
  }
}
