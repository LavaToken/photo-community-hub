import { Router } from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { handleValidationErrors, reportValidators, paginationValidators } from '../middleware/validate';
import { adminDb } from '../config/firebase';
import { AuthRequest } from '../middleware/auth';
import { FieldValue } from 'firebase-admin/firestore';
import { Response, NextFunction } from 'express';

const router = Router({ mergeParams: true });

router.get('/', optionalAuth, paginationValidators, handleValidationErrors, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const locationId = String(req.params.locationId);
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const offset = (page - 1) * limit;

    const snap = await adminDb
      .collection('locations').doc(locationId)
      .collection('reports')
      .orderBy('createdAt', 'desc')
      .limit(limit + 1).offset(offset)
      .get();

    const hasMore = snap.docs.length > limit;
    const docs = snap.docs.slice(0, limit);
    res.json({ data: docs.map((d) => ({ id: d.id, ...d.data() })), hasMore, page, limit, total: docs.length });
  } catch (err) { next(err); }
});

router.post('/', requireAuth, reportValidators, handleValidationErrors, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const locationId = String(req.params.locationId);
    const userSnap = await adminDb.collection('users').doc(req.uid!).get();
    const user = userSnap.data();

    const docRef = await adminDb
      .collection('locations').doc(locationId)
      .collection('reports')
      .add({
        locationId,
        authorId: req.uid,
        authorName: user?.displayName ?? 'Photographer',
        authorAvatarUrl: user?.avatarUrl ?? null,
        text: (req.body.text as string).trim(),
        crowdLevel: req.body.crowdLevel,
        lighting: req.body.lighting,
        rating: req.body.rating,
        genres: req.body.genres,
        equipment: req.body.equipment ?? '',
        settings: req.body.settings ?? '',
        shotAt: new Date(req.body.shotAt as string),
        photoUrls: [],
        createdAt: FieldValue.serverTimestamp(),
      });

    // Update location aggregate rating
    const allReports = await adminDb
      .collection('locations').doc(locationId)
      .collection('reports').get();
    const ratings = allReports.docs.map((d) => d.data().rating as number).filter(Boolean);
    const avgRating = ratings.reduce((a, b) => a + b, 0) / ratings.length;

    await adminDb.collection('locations').doc(locationId).update({
      reviewCount: FieldValue.increment(1),
      averageRating: avgRating,
    });
    await adminDb.collection('users').doc(req.uid!).update({
      reviewCount: FieldValue.increment(1),
    });

    const snap = await docRef.get();
    res.status(201).json({ data: { id: snap.id, ...snap.data() } });
  } catch (err) { next(err); }
});

export default router;
