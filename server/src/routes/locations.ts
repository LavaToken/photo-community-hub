import { Router } from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { handleValidationErrors, locationValidators, paginationValidators, coordinateQueryValidators } from '../middleware/validate';
import {
  getLocations,
  getLocationById,
  createLocation,
  getLocationConditions,
  toggleFavorite,
  toggleFollow,
} from '../controllers/locationsController';
import reportRoutes from './reports';

const router = Router();

router.get('/', optionalAuth, coordinateQueryValidators, paginationValidators, handleValidationErrors, getLocations);
router.get('/:id', optionalAuth, getLocationById);
router.post('/', requireAuth, locationValidators, handleValidationErrors, createLocation);
router.get('/:id/conditions', optionalAuth, getLocationConditions);
router.post('/:id/favorite', requireAuth, toggleFavorite);
router.post('/:id/follow', requireAuth, toggleFollow);
router.use('/:locationId/reports', reportRoutes);

export default router;
