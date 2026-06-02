import { Router } from 'express';
import * as searchController from './controllers/searchController.js';
import { authenticate } from '../auth/middleware/authMiddleware.js';
import { validateQuery } from '../../lib/validate.js';
import { searchQuerySchema } from './model/searchTypes.js';

const router = Router();

router.get('/search', authenticate, validateQuery(searchQuerySchema), searchController.search);

export default router;
