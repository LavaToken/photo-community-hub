import { Router } from 'express';
import { getConditions } from '../controllers/weatherController';
import { generalLimiter } from '../middleware/rateLimiter';

const router = Router();

router.get('/conditions', generalLimiter, getConditions);

export default router;
