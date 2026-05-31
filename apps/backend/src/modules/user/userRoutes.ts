import { Router } from 'express';
import * as userController from './controllers/userController.js';

const router = Router();

router.post('/users', userController.createUser);
router.get('/users/:id', userController.getUser);
router.get('/users', userController.listUsers);

export default router;
