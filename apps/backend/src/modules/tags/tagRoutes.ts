import { Router } from 'express';
import * as tagController from './controllers/tagController.js';
import { authenticate } from '../auth/middleware/authMiddleware.js';
import { validate } from '../../lib/validate.js';
import { suggestTagsSchema } from './model/tagTypes.js';

const router = Router();

router.post('/tags/suggest', authenticate, validate(suggestTagsSchema), tagController.suggest);

export default router;
