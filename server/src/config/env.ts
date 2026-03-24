/**
 * Centralised environment variable validation.
 * The server refuses to start if any required variable is missing —
 * fail fast beats mysterious runtime errors.
 */
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

function optionalEnv(key: string, fallback = ''): string {
  return process.env[key] ?? fallback;
}

export const env = {
  NODE_ENV: optionalEnv('NODE_ENV', 'development'),
  PORT: parseInt(optionalEnv('PORT', '3001'), 10),

  // Firebase Admin (service account — NEVER expose to client)
  FIREBASE_PROJECT_ID: requireEnv('FIREBASE_PROJECT_ID'),
  FIREBASE_CLIENT_EMAIL: requireEnv('FIREBASE_CLIENT_EMAIL'),
  FIREBASE_PRIVATE_KEY: requireEnv('FIREBASE_PRIVATE_KEY').replace(/\\n/g, '\n'),
  FIREBASE_STORAGE_BUCKET: requireEnv('FIREBASE_STORAGE_BUCKET'),

  // Weather API (e.g. OpenWeatherMap)
  OPENWEATHER_API_KEY: requireEnv('OPENWEATHER_API_KEY'),

  // AirVisual / IQAir for air quality
  AIRVISUAL_API_KEY: optionalEnv('AIRVISUAL_API_KEY'),

  // Allowed CORS origin (your frontend URL)
  CLIENT_ORIGIN: optionalEnv('CLIENT_ORIGIN', 'http://localhost:5173'),
} as const;
