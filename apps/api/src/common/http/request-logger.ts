import { randomUUID } from 'node:crypto';
import { pinoHttp } from 'pino-http';
import type { Env } from '../../config/env.js';

/**
 * Assigns a request id and writes one structured line per request.
 * Headers and bodies are never logged, so no credentials or cookies reach the logs.
 */
export function createRequestLogger(level: Env['LOG_LEVEL']) {
  return pinoHttp({
    level,
    genReqId: (_req, res) => {
      const id = randomUUID();
      res.setHeader('X-Request-Id', id);
      return id;
    },
    serializers: {
      req: (req) => ({ id: req.id, method: req.method, url: req.url }),
      res: (res) => ({ statusCode: res.statusCode }),
    },
  });
}
