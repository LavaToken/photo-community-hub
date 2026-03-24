import { Response, NextFunction } from 'express';
import { adminDb } from '../config/firebase';
import { AuthRequest } from '../middleware/auth';

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const snap = await adminDb.collection('users').doc(String(req.params.uid)).get();
    if (!snap.exists) { res.status(404).json({ message: 'User not found' }); return; }
    const data = snap.data()!;
    // Strip private fields before returning another user's profile
    if (req.uid !== req.params.uid) {
      delete data.email;
      delete data.followedLocationIds;
    }
    res.json({ data: { uid: snap.id, ...data } });
  } catch (err) { next(err); }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.uid || req.uid !== req.params.uid) {
      res.status(403).json({ message: 'Forbidden' }); return;
    }

    const allowed = ['displayName', 'bio', 'preferredGenres', 'avatarUrl'];
    const updates: Record<string, unknown> = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    await adminDb.collection('users').doc(req.uid).set(updates, { merge: true });
    res.json({ data: updates });
  } catch (err) { next(err); }
}
