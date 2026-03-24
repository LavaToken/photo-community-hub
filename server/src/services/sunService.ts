import SunCalc from 'suncalc';

interface SunTimes {
  sunrise: Date;
  sunset: Date;
  goldenHourMorningStart: Date;
  goldenHourMorningEnd: Date;
  goldenHourEveningStart: Date;
  goldenHourEveningEnd: Date;
  blueHourMorningStart: Date;
  blueHourMorningEnd: Date;
  blueHourEveningStart: Date;
  blueHourEveningEnd: Date;
  currentCondition: string;
  sunAzimuth: number;
  sunAltitude: number;
}

export function getSunData(lat: number, lng: number, date = new Date()): SunTimes {
  const t = SunCalc.getTimes(date, lat, lng);
  const pos = SunCalc.getPosition(date, lat, lng);

  return {
    sunrise: t.sunrise,
    sunset: t.sunset,
    goldenHourMorningStart: t.sunrise,
    goldenHourMorningEnd: t.goldenHourEnd,
    goldenHourEveningStart: t.goldenHour,
    goldenHourEveningEnd: t.sunset,
    blueHourMorningStart: t.nauticalDawn,
    blueHourMorningEnd: t.dawn,
    blueHourEveningStart: t.dusk,
    blueHourEveningEnd: t.nauticalDusk,
    currentCondition: deriveCondition(t, date),
    sunAzimuth: (pos.azimuth * 180) / Math.PI + 180,
    sunAltitude: (pos.altitude * 180) / Math.PI,
  };
}

function deriveCondition(times: SunCalc.GetTimesResult, now: Date): string {
  const ms = now.getTime();
  if (ms >= times.goldenHour.getTime() && ms <= times.goldenHourEnd.getTime()) return 'golden_hour';
  if (ms >= times.dawn.getTime() && ms <= times.goldenHourEnd.getTime()) return 'blue_hour';
  if (ms >= times.dusk.getTime() && ms <= times.nauticalDusk.getTime()) return 'blue_hour';
  if (ms < times.sunrise.getTime() || ms > times.sunset.getTime()) return 'night';
  const noon = new Date(now); noon.setHours(12, 0, 0, 0);
  if (Math.abs(ms - noon.getTime()) / 3600000 < 2) return 'harsh_midday';
  return 'overcast';
}

export function getBestTimeSlots(lat: number, lng: number, date = new Date()) {
  const t = SunCalc.getTimes(date, lat, lng);
  const fmtHour = (d: Date) => d.getHours() + d.getMinutes() / 60;

  return [
    { label: 'Blue Hour (AM)', startHour: fmtHour(t.nauticalDawn), endHour: fmtHour(t.dawn), score: 90, reason: 'Soft cool light, ideal for cityscapes' },
    { label: 'Golden Hour (AM)', startHour: fmtHour(t.sunrise), endHour: fmtHour(t.goldenHourEnd), score: 100, reason: 'Warm directional light, long shadows' },
    { label: 'Golden Hour (PM)', startHour: fmtHour(t.goldenHour), endHour: fmtHour(t.sunset), score: 100, reason: 'Warm glow, dramatic portraits' },
    { label: 'Blue Hour (PM)', startHour: fmtHour(t.dusk), endHour: fmtHour(t.nauticalDusk) + 24, score: 88, reason: 'Deep blue sky balanced with city lights' },
  ].sort((a, b) => b.score - a.score);
}
