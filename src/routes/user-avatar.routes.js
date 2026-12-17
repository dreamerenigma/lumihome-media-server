import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { uploadAvatar } from '../middleware/upload.middleware.js';
import { uploadUserAvatar, getUserAvatar } from '../controllers/user-avatar.controller.js';

const router = Router();

router.post('/me/avatar', authMiddleware, uploadAvatar, uploadUserAvatar);
router.get('/:userId/avatar/:fileName', getUserAvatar);

export default router;
