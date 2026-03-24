import { Response, NextFunction } from 'express';
import { adminDb } from '../config/firebase';
import { AuthRequest } from '../middleware/auth';
import { estimateCrowdLevel } from '../services/crowdService';
import { getCurrentWeather, getAirQuality } from '../services/weatherService';
import { getSunData, getBestTimeSlots } from '../services/sunService';
import { FieldValue } from 'firebase-admin/firestore';

export async function getLocations(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { genre, page = 1, limit = 20 } = req.query;
    let query = adminDb.collection('locations').orderBy('createdAt', 'desc');

    if (genre) query = query.where('genres', 'array-contains', String(genre)) as typeof query;

    const offset = (Number(page) - 1) * Number(limit);
    const snap = await query.limit(Number(limit) + 1).offset(offset).get();
    const hasMore = snap.docs.length > Number(limit);
    const docs = snap.docs.slice(0, Number(limit));

    const locations = docs.map((d) => ({ id: d.id, ...d.data() }));

    res.json({ data: locations, page: Number(page), limit: Number(limit), hasMore, total: locations.length });
  } catch (err) { next(err); }
}

export async function getLocationById(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const snap = await adminDb.collection('locations').doc(String(req.params.id)).get();
    if (!snap.exists) { res.status(404).json({ message: 'Location not found' }); return; }
    res.json({ data: { id: snap.id, ...snap.data() } });
  } catch (err) { next(err); }
}

export async function createLocation(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { name, description, coordinates, address, genres, tags } = req.body;

    const doc = await adminDb.collection('locations').add({
      name: name.trim(),
      description: description?.trim() ?? '',
      coordinates,
      address: address?.trim() ?? '',
      genres,
      tags: tags ?? [],
      submittedBy: req.uid,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      favoriteCount: 0,
      reviewCount: 0,
      averageRating: 0,
    });

    const snap = await doc.get();
    res.status(201).json({ data: { id: snap.id, ...snap.data() } });
  } catch (err) { next(err); }
}

export async function getLocationConditions(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const locationId = String(req.params.id);
    const locSnap = await adminDb.collection('locations').doc(locationId).get();
    if (!locSnap.exists) { res.status(404).json({ message: 'Location not found' }); return; }

    const location = locSnap.data()!;
    const { lat, lng } = location.coordinates;

    const [weather, airQuality, crowd, sunData, bestSlots] = await Promise.all([
      getCurrentWeather(lat, lng),
      getAirQuality(lat, lng),
      estimateCrowdLevel(locationId, lat, lng),
      Promise.resolve(getSunData(lat, lng)),
      Promise.resolve(getBestTimeSlots(lat, lng)),
    ]);

    const overallScore = Math.round(
      (100 - crowd.score * 0.3) * 0.3 +
      (sunData.sunAltitude > 0 && sunData.sunAltitude < 15 ? 100 : 50) * 0.4 +
      (weather.cloudCover < 30 ? 80 : 50) * 0.3,
    );

    res.json({
      data: {
        crowdLevel: crowd.level,
        crowdScore: crowd.score,
        lighting: sunData,
        weather,
        airQuality,
        fireRisk: { level: 'low', score: 10 },
        bestTimeSlots: bestSlots,
        genreSuitability: location.genres.map((g: string) => ({
          genre: g, score: overallScore, notes: 'Conditions are generally good',
        })),
        overallScore,
      },
    });
  } catch (err) { next(err); }
}

export async function toggleFavorite(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.uid) { res.status(401).json({ message: 'Authentication required' }); return; }

    const userRef = adminDb.collection('users').doc(req.uid!);
    const userSnap = await userRef.get();
    const favorites: string[] = userSnap.data()?.favoriteLocationIds ?? [];
    const id = String(req.params.id);

    const favorited = !favorites.includes(id);
    await userRef.update({
      favoriteLocationIds: favorited
        ? FieldValue.arrayUnion(id)
        : FieldValue.arrayRemove(id),
    });

    await adminDb.collection('locations').doc(id).update({
      favoriteCount: FieldValue.increment(favorited ? 1 : -1),
    });

    res.json({ data: { favorited } });
  } catch (err) { next(err); }
}

export async function toggleFollow(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.uid) { res.status(401).json({ message: 'Authentication required' }); return; }
    const userRef = adminDb.collection('users').doc(req.uid!);
    const userSnap = await userRef.get();
    const followed: string[] = userSnap.data()?.followedLocationIds ?? [];
    const id = String(req.params.id);
    const following = !followed.includes(id);
    await userRef.update({
      followedLocationIds: following ? FieldValue.arrayUnion(id) : FieldValue.arrayRemove(id),
    });
    res.json({ data: { following } });
  } catch (err) { next(err); }
}
