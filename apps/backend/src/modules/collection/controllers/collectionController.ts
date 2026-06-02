import type { Response } from 'express';
import type { AuthRequest } from '../../auth/middleware/authMiddleware.js';
import * as collectionService from '../services/collectionService.js';
import type {
  CreateCollectionDTO,
  UpdateCollectionDTO,
  AddItemDTO,
} from '../model/collectionTypes.js';

export async function create(req: AuthRequest, res: Response): Promise<void> {
  try {
    const collection = await collectionService.create(req.userId!, req.body as CreateCollectionDTO);
    res.status(201).json(collection);
  } catch (err) {
    console.error('[Collection] Create failed:', (err as Error).message);
    res.status(500).json({ error: 'Failed to create collection' });
  }
}

export async function list(req: AuthRequest, res: Response): Promise<void> {
  try {
    const collections = await collectionService.list(req.userId!);
    res.json(collections);
  } catch (err) {
    console.error('[Collection] List failed:', (err as Error).message);
    res.status(500).json({ error: 'Failed to list collections' });
  }
}

export async function getById(req: AuthRequest, res: Response): Promise<void> {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 20));
    const pageToken = req.query.pageToken as string | undefined;
    const collectionId = req.params.id as string;
    const result = await collectionService.getById(req.userId!, collectionId, pageToken, limit);

    if (!result) {
      res.status(404).json({ error: 'Collection not found' });
      return;
    }

    res.json(result);
  } catch (err) {
    console.error('[Collection] Get failed:', (err as Error).message);
    res.status(500).json({ error: 'Failed to get collection' });
  }
}

export async function update(req: AuthRequest, res: Response): Promise<void> {
  try {
    const collectionId = req.params.id as string;
    const collection = await collectionService.update(
      req.userId!,
      collectionId,
      req.body as UpdateCollectionDTO,
    );

    if (!collection) {
      res.status(404).json({ error: 'Collection not found' });
      return;
    }

    res.json(collection);
  } catch (err) {
    console.error('[Collection] Update failed:', (err as Error).message);
    res.status(500).json({ error: 'Failed to update collection' });
  }
}

export async function remove(req: AuthRequest, res: Response): Promise<void> {
  try {
    const collectionId = req.params.id as string;
    const deleted = await collectionService.remove(req.userId!, collectionId);

    if (!deleted) {
      res.status(404).json({ error: 'Collection not found' });
      return;
    }

    res.status(204).end();
  } catch (err) {
    console.error('[Collection] Delete failed:', (err as Error).message);
    res.status(500).json({ error: 'Failed to delete collection' });
  }
}

export async function addItem(req: AuthRequest, res: Response): Promise<void> {
  try {
    const collectionId = req.params.id as string;
    const item = await collectionService.addItem(req.userId!, collectionId, req.body as AddItemDTO);

    if (!item) {
      res.status(404).json({ error: 'Collection not found' });
      return;
    }

    res.status(201).json(item);
  } catch (err) {
    console.error('[Collection] Add item failed:', (err as Error).message);
    res.status(500).json({ error: 'Failed to add item' });
  }
}

export async function removeItem(req: AuthRequest, res: Response): Promise<void> {
  try {
    const collectionId = req.params.id as string;
    const nasaId = req.params.nasaId as string;
    const deleted = await collectionService.removeItem(req.userId!, collectionId, nasaId);

    if (!deleted) {
      res.status(404).json({ error: 'Collection or item not found' });
      return;
    }

    res.status(204).end();
  } catch (err) {
    console.error('[Collection] Remove item failed:', (err as Error).message);
    res.status(500).json({ error: 'Failed to remove item' });
  }
}

export async function updateTags(req: AuthRequest, res: Response): Promise<void> {
  try {
    const collectionId = req.params.id as string;
    const nasaId = req.params.nasaId as string;
    const { tags } = req.body as { tags: string[] };
    const updated = await collectionService.updateItemTags(req.userId!, collectionId, nasaId, tags);

    if (!updated) {
      res.status(404).json({ error: 'Collection not found' });
      return;
    }

    res.json({ tags });
  } catch (err) {
    console.error('[Collection] Update tags failed:', (err as Error).message);
    res.status(500).json({ error: 'Failed to update tags' });
  }
}
