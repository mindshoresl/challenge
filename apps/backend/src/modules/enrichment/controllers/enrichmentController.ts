import type { Response } from 'express';
import type { AuthRequest } from '../../auth/middleware/authMiddleware.js';
import { enrichStream } from '../services/enrichmentService.js';
import type { EnrichBody } from '../model/enrichmentTypes.js';

export async function enrich(req: AuthRequest, res: Response): Promise<void> {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  try {
    await enrichStream(req.body as EnrichBody, res);
  } catch (err) {
    console.error('[Enrich] Failed:', (err as Error).message);
    res.write(`data: ${JSON.stringify({ type: 'error', message: 'Internal server error' })}\n\n`);
    res.end();
  }
}
