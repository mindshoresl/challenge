import type { Response } from 'express';
import type { AuthRequest } from '../../auth/middleware/authMiddleware.js';
import * as tagService from '../services/tagService.js';
import type { SuggestTagsBody } from '../model/tagTypes.js';

export async function suggest(req: AuthRequest, res: Response): Promise<void> {
  try {
    const tags = await tagService.suggestTags(req.body as SuggestTagsBody);
    res.json({ tags });
  } catch {
    res.status(500).json({ error: 'Failed to suggest tags' });
  }
}
