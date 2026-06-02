import { Router } from 'express';
import * as collectionController from './controllers/collectionController.js';
import { authenticate } from '../auth/middleware/authMiddleware.js';
import { validate } from '../../lib/validate.js';
import {
  createCollectionSchema,
  updateCollectionSchema,
  addItemSchema,
  updateItemTagsSchema,
} from './model/collectionTypes.js';

const router = Router();

router.post(
  '/collections',
  authenticate,
  validate(createCollectionSchema),
  collectionController.create,
);
router.get('/collections', authenticate, collectionController.list);
router.get('/collections/:id', authenticate, collectionController.getById);
router.put(
  '/collections/:id',
  authenticate,
  validate(updateCollectionSchema),
  collectionController.update,
);
router.delete('/collections/:id', authenticate, collectionController.remove);
router.post(
  '/collections/:id/items',
  authenticate,
  validate(addItemSchema),
  collectionController.addItem,
);
router.delete('/collections/:id/items/:nasaId', authenticate, collectionController.removeItem);
router.patch(
  '/collections/:id/items/:nasaId/tags',
  authenticate,
  validate(updateItemTagsSchema),
  collectionController.updateTags,
);

export default router;
