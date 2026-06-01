import type { Response } from 'express';
import type { AuthRequest } from '../../auth/middleware/authMiddleware.js';
import type { SearchQuery } from '../model/searchTypes.js';
import * as searchService from '../services/searchService.js';

export async function search(req: AuthRequest, res: Response): Promise<void> {
  try {
    const result = await searchService.search(req.query as unknown as SearchQuery);
    res.json(result);
  } catch {
    res.status(502).json({ error: 'Search service unavailable' });
  }
}
