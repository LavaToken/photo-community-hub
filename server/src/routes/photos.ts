import { Router } from 'express';
import multer from 'multer';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { uploadLimiter } from '../middleware/rateLimiter';
import { getPhotos, uploadPhoto } from '../controllers/photosController';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const router = Router();

router.get('/', optionalAuth, getPhotos);
router.post('/', requireAuth, uploadLimiter, upload.single('photo'), uploadPhoto);

export default router;
