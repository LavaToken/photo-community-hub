import { Response, NextFunction } from 'express';
import { adminDb, adminStorage } from '../config/firebase';
import { AuthRequest } from '../middleware/auth';
import { FieldValue } from 'firebase-admin/firestore';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Allowed MIME types for uploads
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 10;

export async function getPhotos(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { locationId, page = 1, limit = 12 } = req.query;
    let query = adminDb.collection('photos').orderBy('uploadedAt', 'desc') as FirebaseFirestore.Query;
    if (locationId) query = query.where('locationId', '==', locationId);

    const offset = (Number(page) - 1) * Number(limit);
    const snap = await query.limit(Number(limit) + 1).offset(offset).get();
    const hasMore = snap.docs.length > Number(limit);
    const docs = snap.docs.slice(0, Number(limit));

    res.json({ data: docs.map((d) => ({ id: d.id, ...d.data() })), hasMore, page: Number(page), limit: Number(limit), total: docs.length });
  } catch (err) { next(err); }
}

export async function uploadPhoto(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.uid) { res.status(401).json({ message: 'Authentication required' }); return; }
    if (!req.file) { res.status(400).json({ message: 'No file provided' }); return; }

    const { mimetype, size, buffer, originalname } = req.file;

    if (!ALLOWED_TYPES.includes(mimetype)) {
      res.status(400).json({ message: 'Only JPEG, PNG, and WebP images are allowed' });
      return;
    }

    if (size > MAX_SIZE_MB * 1024 * 1024) {
      res.status(400).json({ message: `File must be under ${MAX_SIZE_MB}MB` });
      return;
    }

    const ext = path.extname(originalname) || '.jpg';
    const filename = `photos/${req.uid}/${uuidv4()}${ext}`;
    const file = adminStorage.file(filename);

    await file.save(buffer, {
      metadata: { contentType: mimetype },
      public: true,
    });

    const publicUrl = `https://storage.googleapis.com/${adminStorage.name}/${filename}`;

    const { locationId, caption, genre, lighting, crowdLevel, equipment, settings, shotAt } = req.body;

    const locSnap = await adminDb.collection('locations').doc(locationId).get();
    const locationName = locSnap.exists ? locSnap.data()!.name : 'Unknown';

    const userSnap = await adminDb.collection('users').doc(req.uid).get();
    const userData = userSnap.data();

    const docRef = await adminDb.collection('photos').add({
      locationId,
      locationName,
      authorId: req.uid,
      authorName: userData?.displayName ?? 'Photographer',
      authorAvatarUrl: userData?.avatarUrl ?? null,
      imageUrl: publicUrl,
      caption: caption?.trim() ?? '',
      genre,
      lighting,
      crowdLevel,
      equipment: equipment ?? '',
      settings: settings ?? '',
      shotAt: new Date(shotAt),
      uploadedAt: FieldValue.serverTimestamp(),
      likeCount: 0,
      coordinates: locSnap.data()?.coordinates ?? {},
    });

    await adminDb.collection('users').doc(req.uid).update({
      photoCount: FieldValue.increment(1),
    });

    const snap = await docRef.get();
    res.status(201).json({ data: { id: snap.id, ...snap.data() } });
  } catch (err) { next(err); }
}
