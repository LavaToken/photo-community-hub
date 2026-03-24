import { Router } from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { getProfile, updateProfile } from '../controllers/usersController';

const router = Router();

router.get('/:uid', optionalAuth, getProfile);
router.patch('/:uid', requireAuth, updateProfile);

export default router;
