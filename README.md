# Photo Community Hub

A Progressive Web App (PWA) for photographers to discover and share shooting locations with real-time, photography-specific data.

## What it does

- **Map of shooting spots** — crowd levels, current lighting conditions (golden hour windows, sun position), genre suitability scores, air quality
- **Community reviews & photos** — submit reports with conditions, upload sample shots
- **Real-time conditions** — automatically calculated golden/blue hour windows, sun altitude & azimuth, crowd estimates from community reports
- **Personalised feed** — photos from locations you follow, filtered by genre
- **Secure accounts** — Firebase Auth with Google sign-in and email/password

---

## Architecture

```
photo-community-hub/
├── client/          # React 18 + TypeScript + Vite (PWA)
│   └── src/
│       ├── components/   Map/, Location/, Feed/, UI/
│       ├── pages/        MapPage, LocationDetailPage, FeedPage, ProfilePage, AuthPage
│       ├── services/     firebase.ts, api.ts, auth.ts, locations.ts
│       ├── hooks/        useAuth, useGeolocation, useLocation
│       ├── context/      AuthContext
│       ├── types/        shared TypeScript interfaces
│       └── utils/        photography.ts (sun math), formatting.ts
│
├── server/          # Node.js + Express + TypeScript (API proxy)
│   └── src/
│       ├── config/       env.ts (validated), firebase.ts (Admin SDK)
│       ├── middleware/    auth.ts, validate.ts, rateLimiter.ts, errorHandler.ts
│       ├── routes/        locations, weather, photos, users, reports
│       ├── controllers/  locationsController, weatherController, photosController, usersController
│       └── services/     weatherService.ts, crowdService.ts, sunService.ts
│
├── firebase.rules   # Firestore security rules
└── .env.example     # Template for all required environment variables
```

### Security model

| Layer | What's protected |
|---|---|
| `.gitignore` | `.env*` files never committed |
| Vite env vars | `VITE_` prefix exposes only Firebase *project config* (safe public identifiers) |
| Express proxy | All third-party API keys (`OPENWEATHER_API_KEY`, etc.) live **only on the server** |
| Firebase Auth | Every mutating API request requires a verified Firebase ID token |
| Firestore rules | Users can only read/write their own data; location aggregates updated via Admin SDK only |
| Rate limiting | Auth: 20 req/15 min · General: 200 req/15 min · Uploads: 30/hr |
| Helmet + CORS | Security headers + origin restriction on the Express server |

---

## Prerequisites

- Node.js ≥ 18
- npm ≥ 9
- A Firebase project (free Spark plan works for development)
- An OpenWeatherMap API key (free tier)

---

## Getting API keys

### 1. Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project**
2. Enable **Authentication** → Sign-in methods: Email/Password + Google
3. Enable **Firestore Database** (start in test mode, then deploy `firebase.rules`)
4. Enable **Storage**
5. **Client config** — Project Settings → Your apps → Add Web app → copy the config object
6. **Server service account** — Project Settings → Service accounts → **Generate new private key** → download the JSON

### 2. OpenWeatherMap

1. Sign up at [openweathermap.org](https://openweathermap.org/api)
2. Subscribe to the **Current Weather Data** (free) and **Air Pollution** (free) APIs
3. Copy your API key from the API keys tab

---

## Local setup

### 1. Clone & configure environment variables

```bash
git clone https://github.com/YOUR_USERNAME/photo-community-hub.git
cd photo-community-hub

# Create server .env
cp .env.example server/.env
# Fill in server/.env with real values (see "Getting API keys" above)

# Create client .env
cp .env.example client/.env
# Fill in client/.env — only the VITE_ prefixed values matter here
```

### 2. Install dependencies

```bash
# Install client deps
cd client && npm install

# Install server deps
cd ../server && npm install
```

### 3. Deploy Firestore security rules

```bash
npm install -g firebase-tools
firebase login
firebase use your-project-id
firebase deploy --only firestore:rules
```

### 4. Run in development

Open two terminals:

```bash
# Terminal 1 — Express backend (port 3001)
cd server && npm run dev

# Terminal 2 — Vite frontend (port 5173, proxies /api → :3001)
cd client && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Building for production

```bash
# Build the client
cd client && npm run build   # outputs to client/dist/

# Build the server
cd server && npm run build   # outputs to server/dist/

# Start the production server
cd server && npm start
```

Serve `client/dist/` as a static site (Vercel, Netlify, Firebase Hosting, etc.) and deploy `server/` to a Node.js host (Railway, Render, Fly.io, etc.).

### Production environment variables

Set the same variables from `.env.example` in your hosting platform's environment variables dashboard. Never commit `.env` files.

---

## PWA features

- Installable on mobile home screen
- Offline map tile caching (OpenStreetMap tiles cached for 30 days)
- Network-first API caching with 10 s timeout fallback
- `manifest.json` configured for standalone display

Add icon images at:
- `client/public/icons/icon-192.png` (192×192)
- `client/public/icons/icon-512.png` (512×512)

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router v6 |
| Map | Leaflet + react-leaflet (free OpenStreetMap tiles — no API key) |
| Auth & DB | Firebase Auth, Firestore, Firebase Storage |
| PWA | vite-plugin-pwa (Workbox) |
| Sun math | SunCalc |
| Backend | Node.js, Express, TypeScript |
| Weather | OpenWeatherMap API (proxied) |
| Security | Helmet, CORS, express-rate-limit, express-validator, Firebase Admin SDK |

---

## Contributing

1. Fork the repo and create a feature branch
2. Run `npm run dev` in both `client/` and `server/`
3. Never commit real API keys — use `.env.example` format
4. Submit a pull request with a clear description
