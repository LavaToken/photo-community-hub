import { Request, Response, NextFunction } from 'express';
import { validationResult, body, param, query } from 'express-validator';

/** Runs after validation chains — returns 422 if any errors found */
export function handleValidationErrors(req: Request, res: Response, next: NextFunction): void {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422).json({ message: 'Validation failed', errors: errors.array() });
    return;
  }
  next();
}

export const locationValidators = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('description').trim().optional().isLength({ max: 1000 }),
  body('coordinates.lat').isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('coordinates.lng').isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
  body('address').trim().optional().isLength({ max: 200 }),
  body('genres').isArray({ min: 1, max: 10 }).withMessage('At least one genre required'),
  body('genres.*').isIn([
    'street', 'portrait', 'landscape', 'macro', 'architecture',
    'wildlife', 'astrophotography', 'documentary', 'fashion', 'abstract',
  ]).withMessage('Invalid genre'),
  body('tags').optional().isArray({ max: 20 }),
  body('tags.*').optional().trim().isLength({ max: 30 }),
];

export const reportValidators = [
  body('text').trim().notEmpty().withMessage('Report text is required').isLength({ max: 2000 }),
  body('crowdLevel').isIn(['empty', 'quiet', 'moderate', 'busy', 'crowded']),
  body('lighting').isIn(['golden_hour', 'blue_hour', 'harsh_midday', 'overcast', 'night', 'sunrise']),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1–5'),
  body('genres').isArray({ min: 1 }),
  body('shotAt').isISO8601().withMessage('Invalid date'),
];

export const paginationValidators = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
];

export const coordinateQueryValidators = [
  query('lat').optional().isFloat({ min: -90, max: 90 }),
  query('lng').optional().isFloat({ min: -180, max: 180 }),
  query('radius').optional().isFloat({ min: 100, max: 50000 }),
];
