import { Router } from 'express';
import * as enrichmentController from './controllers/enrichmentController.js';
import { authenticate } from '../auth/middleware/authMiddleware.js';
import { validate } from '../../lib/validate.js';
import { enrichBodySchema } from './model/enrichmentTypes.js';

const router = Router();

router.post('/enrich', authenticate, validate(enrichBodySchema), enrichmentController.enrich);

export default router;
