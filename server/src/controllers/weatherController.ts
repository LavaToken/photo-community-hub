import { Request, Response, NextFunction } from 'express';
import { getCurrentWeather, getAirQuality } from '../services/weatherService';
import { getSunData, getBestTimeSlots } from '../services/sunService';

export async function getConditions(req: Request, res: Response, next: NextFunction) {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);

    if (isNaN(lat) || isNaN(lng)) {
      res.status(400).json({ message: 'lat and lng query params are required' });
      return;
    }

    const [weather, airQuality, sunData, bestSlots] = await Promise.all([
      getCurrentWeather(lat, lng),
      getAirQuality(lat, lng),
      Promise.resolve(getSunData(lat, lng)),
      Promise.resolve(getBestTimeSlots(lat, lng)),
    ]);

    res.json({
      data: {
        weather,
        airQuality,
        lighting: sunData,
        bestTimeSlots: bestSlots,
      },
    });
  } catch (err) {
    next(err);
  }
}
