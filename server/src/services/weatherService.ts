/**
 * Proxies requests to OpenWeatherMap.
 * The API key is ONLY available in this server-side file — never in the client build.
 */
import axios from 'axios';
import { env } from '../config/env';

const OWM_BASE = 'https://api.openweathermap.org/data/2.5';
const AQI_BASE = 'https://api.openweathermap.org/data/2.5';

export interface OWMWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  cloudCover: number;
  visibility: number;
  uvIndex: number;
  condition: string;
  icon: string;
}

export interface AirQualityData {
  aqi: number;
  category: string;
  pm25: number;
  pm10: number;
}

export async function getCurrentWeather(lat: number, lng: number): Promise<OWMWeather> {
  const { data } = await axios.get(`${OWM_BASE}/weather`, {
    params: {
      lat,
      lon: lng,
      appid: env.OPENWEATHER_API_KEY,
      units: 'metric',
    },
    timeout: 8000,
  });

  return {
    temperature: data.main.temp,
    feelsLike: data.main.feels_like,
    humidity: data.main.humidity,
    windSpeed: data.wind.speed,
    cloudCover: data.clouds.all,
    visibility: data.visibility / 1000,
    uvIndex: 0,
    condition: data.weather[0].description,
    icon: data.weather[0].icon,
  };
}

export async function getAirQuality(lat: number, lng: number): Promise<AirQualityData> {
  const { data } = await axios.get(`${AQI_BASE}/air_pollution`, {
    params: { lat, lon: lng, appid: env.OPENWEATHER_API_KEY },
    timeout: 8000,
  });

  const aqi = data.list[0].main.aqi;
  const components = data.list[0].components;

  const categories = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];

  return {
    aqi: aqi * 50,
    category: categories[aqi - 1] ?? 'Unknown',
    pm25: components.pm2_5,
    pm10: components.pm10,
  };
}
