import SunCalc from 'suncalc';
import type { SunInfo, LightingCondition, CrowdLevel, GenreSuitability, TimeSlot, PhotoGenre } from '../types';

export function getSunInfo(lat: number, lng: number, date = new Date()): SunInfo {
  const times = SunCalc.getTimes(date, lat, lng);
  const pos = SunCalc.getPosition(date, lat, lng);

  const condition = getCurrentLightingCondition(times, date);

  return {
    sunrise: times.sunrise,
    sunset: times.sunset,
    goldenHourMorningStart: times.sunrise,
    goldenHourMorningEnd: times.goldenHourEnd,
    goldenHourEveningStart: times.goldenHour,
    goldenHourEveningEnd: times.sunset,
    blueHourMorningStart: times.nauticalDawn,
    blueHourMorningEnd: times.dawn,
    blueHourEveningStart: times.dusk,
    blueHourEveningEnd: times.nauticalDusk,
    currentCondition: condition,
    sunAzimuth: (pos.azimuth * 180) / Math.PI + 180,
    sunAltitude: (pos.altitude * 180) / Math.PI,
  };
}

function getCurrentLightingCondition(
  times: SunCalc.GetTimesResult,
  now: Date,
): LightingCondition {
  const t = now.getTime();

  if (t >= times.goldenHour.getTime() && t <= times.goldenHourEnd.getTime()) return 'golden_hour';
  if (t >= times.dawn.getTime() && t <= times.goldenHourEnd.getTime()) return 'blue_hour';
  if (t >= times.dusk.getTime() && t <= times.nauticalDusk.getTime()) return 'blue_hour';
  if (t < times.sunrise.getTime() || t > times.sunset.getTime()) return 'night';

  const midday = new Date(now);
  midday.setHours(12, 0, 0, 0);
  const hoursFromNoon = Math.abs(t - midday.getTime()) / 3600000;
  if (hoursFromNoon < 2) return 'harsh_midday';

  return 'overcast';
}

export function getLightingLabel(condition: LightingCondition): string {
  const labels: Record<LightingCondition, string> = {
    golden_hour: 'Golden Hour',
    blue_hour: 'Blue Hour',
    harsh_midday: 'Harsh Midday',
    overcast: 'Overcast / Diffused',
    night: 'Night',
    sunrise: 'Sunrise',
  };
  return labels[condition];
}

export function getLightingScore(condition: LightingCondition): number {
  const scores: Record<LightingCondition, number> = {
    golden_hour: 100,
    sunrise: 95,
    blue_hour: 90,
    overcast: 70,
    harsh_midday: 30,
    night: 60,
  };
  return scores[condition];
}

export function getCrowdLevelLabel(level: CrowdLevel): string {
  const labels: Record<CrowdLevel, string> = {
    empty: 'Empty',
    quiet: 'Quiet',
    moderate: 'Moderate',
    busy: 'Busy',
    crowded: 'Very Crowded',
  };
  return labels[level];
}

export function getCrowdColor(level: CrowdLevel): string {
  const colors: Record<CrowdLevel, string> = {
    empty: '#22c55e',
    quiet: '#86efac',
    moderate: '#facc15',
    busy: '#f97316',
    crowded: '#ef4444',
  };
  return colors[level];
}

export function getBestTimeSlots(lat: number, lng: number, date = new Date()): TimeSlot[] {
  const times = SunCalc.getTimes(date, lat, lng);
  const fmtHour = (d: Date) => d.getHours() + d.getMinutes() / 60;

  return [
    {
      label: 'Blue Hour (Morning)',
      startHour: fmtHour(times.nauticalDawn),
      endHour: fmtHour(times.dawn),
      score: 90,
      reason: 'Soft, cool light perfect for cityscapes and minimalist landscapes',
    },
    {
      label: 'Golden Hour (Morning)',
      startHour: fmtHour(times.sunrise),
      endHour: fmtHour(times.goldenHourEnd),
      score: 100,
      reason: 'Warm directional light, long shadows, ideal for almost every genre',
    },
    {
      label: 'Golden Hour (Evening)',
      startHour: fmtHour(times.goldenHour),
      endHour: fmtHour(times.sunset),
      score: 100,
      reason: 'Warm glow, dramatic shadows, best for portraits and landscapes',
    },
    {
      label: 'Blue Hour (Evening)',
      startHour: fmtHour(times.dusk),
      endHour: fmtHour(times.nauticalDusk) + 24,
      score: 88,
      reason: 'Deep blue sky balanced with city lights — great for architecture',
    },
  ].sort((a, b) => b.score - a.score);
}

export function getGenreSuitability(
  genres: PhotoGenre[],
  condition: LightingCondition,
  crowdLevel: CrowdLevel,
): GenreSuitability[] {
  const lightScore = getLightingScore(condition);
  const crowdPenalty = { empty: 0, quiet: 0, moderate: 10, busy: 20, crowded: 35 }[crowdLevel];

  return genres.map((genre) => {
    let baseScore = lightScore;
    let notes = '';

    switch (genre) {
      case 'street':
        baseScore = Math.max(0, lightScore - (crowdLevel === 'empty' ? 15 : -5));
        notes = crowdLevel === 'crowded' ? 'High foot traffic adds natural subjects' : 'Light crowd for candid shots';
        break;
      case 'portrait':
        baseScore = lightScore - crowdPenalty;
        notes = condition === 'golden_hour' ? 'Perfect for warm, flattering skin tones' : 'Find open shade to avoid harsh shadows';
        break;
      case 'landscape':
        baseScore = lightScore - crowdPenalty / 2;
        notes = condition === 'golden_hour' || condition === 'blue_hour' ? 'Ideal lighting conditions' : 'Consider waiting for better light';
        break;
      case 'architecture':
        baseScore = condition === 'blue_hour' ? 95 : lightScore - crowdPenalty;
        notes = 'Blue hour balances sky with lit building interiors perfectly';
        break;
      case 'macro':
        baseScore = condition === 'harsh_midday' ? 60 : lightScore - 10;
        notes = 'Diffused light or morning dew enhances macro subjects';
        break;
      case 'astrophotography':
        baseScore = condition === 'night' ? 95 : 0;
        notes = condition === 'night' ? 'Check moon phase and light pollution' : 'Requires darkness — plan for post-sunset';
        break;
      default:
        baseScore = lightScore - crowdPenalty;
        notes = 'General conditions apply';
    }

    return { genre, score: Math.min(100, Math.max(0, baseScore)), notes };
  });
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function isGoldenHourNow(lat: number, lng: number): boolean {
  const now = new Date();
  const times = SunCalc.getTimes(now, lat, lng);
  const t = now.getTime();
  const morningGolden = t >= times.sunrise.getTime() && t <= times.goldenHourEnd.getTime();
  const eveningGolden = t >= times.goldenHour.getTime() && t <= times.sunset.getTime();
  return morningGolden || eveningGolden;
}
