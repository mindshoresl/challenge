import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { z } from 'zod';
import { createRequestLogger } from './common/http/request-logger.js';
import type { Env } from './config/env.js';

/**
 * HTTP setup shared by the server and the tests.
 * The application must be created with `bodyParser: false`.
 */
export function configureApp(app: NestExpressApplication, env: Env): void {
  // Validation messages are shown to the user.
  z.config(z.locales.es());

  app.set('trust proxy', env.TRUST_PROXY);
  app.setGlobalPrefix('api');

  app.use(createRequestLogger(env.LOG_LEVEL));
  app.use(helmet());
  // Vercel honours the backend cache headers: private responses must never be cached.
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.useBodyParser('json', { limit: '100kb' });
}
