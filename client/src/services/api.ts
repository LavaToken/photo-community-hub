/**
 * Axios instance that points all requests at our own Express backend.
 * The backend is responsible for calling external APIs (weather, crowd, etc.)
 * so that third-party API keys never reach the browser.
 */
import axios from 'axios';
import { auth } from './firebase';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the Firebase ID token on every request so the backend can verify identity
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalise error shapes
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message: string =
      error.response?.data?.message ?? error.message ?? 'An unexpected error occurred';
    return Promise.reject({ message, status: error.response?.status, code: error.response?.data?.code });
  },
);

export default api;
