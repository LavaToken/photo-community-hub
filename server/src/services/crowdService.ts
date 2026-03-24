/**
 * Estimates crowd level for a location.
 *
 * Currently uses a heuristic based on:
 *  - Day of week + time of day
 *  - Community-reported crowd levels (aggregated from reports in Firestore)
 *
 * In production you could integrate Google Popular Times data (via
 * a scraping proxy or an unofficial API) or Foursquare venue data.
 */
import { adminDb } from '../config/firebase';
import type { CrowdLevel } from '../types';

export async function estimateCrowdLevel(
  locationId: string,
  lat: number,
  lng: number,
): Promise<{ level: CrowdLevel; score: number }> {
  // Pull the last 20 reports for this location
  const reportsSnap = await adminDb
    .collection('locations')
    .doc(locationId)
    .collection('reports')
    .orderBy('createdAt', 'desc')
    .limit(20)
    .get();

  const levels: CrowdLevel[] = reportsSnap.docs.map(
    (d) => d.data().crowdLevel as CrowdLevel,
  );

  if (levels.length > 0) {
    const scores: Record<CrowdLevel, number> = {
      empty: 10, quiet: 25, moderate: 50, busy: 75, crowded: 95,
    };
    const avg = levels.reduce((acc, l) => acc + scores[l], 0) / levels.length;
    return { level: scoreToLevel(avg), score: Math.round(avg) };
  }

  // Fallback: time-based heuristic
  return heuristicCrowd();
}

function scoreToLevel(score: number): CrowdLevel {
  if (score < 20) return 'empty';
  if (score < 40) return 'quiet';
  if (score < 60) return 'moderate';
  if (score < 80) return 'busy';
  return 'crowded';
}

function heuristicCrowd(): { level: CrowdLevel; score: number } {
  const now = new Date();
  const hour = now.getHours();
  const day = now.getDay();
  const isWeekend = day === 0 || day === 6;

  let score = 30;
  if (isWeekend) score += 20;
  if (hour >= 10 && hour < 14) score += 15;
  if (hour >= 17 && hour < 20) score += 20;
  if (hour < 6 || hour >= 21) score -= 20;

  score = Math.max(5, Math.min(95, score));
  return { level: scoreToLevel(score), score };
}
