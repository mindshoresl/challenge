import { Router } from 'express';
import * as authController from './controllers/authController.js';
import { authenticate } from './middleware/authMiddleware.js';
import { authLimiter } from '../../middleware/rateLimiter.js';
import { validate } from '../../lib/validate.js';
import { registerSchema, loginSchema } from './model/authTypes.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.me);

export default router;
