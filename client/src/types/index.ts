// ─── Geography ───────────────────────────────────────────────────────────────

export interface LatLng {
  lat: number;
  lng: number;
}

// ─── Photography ─────────────────────────────────────────────────────────────

export type PhotoGenre =
  | 'street'
  | 'portrait'
  | 'landscape'
  | 'macro'
  | 'architecture'
  | 'wildlife'
  | 'astrophotography'
  | 'documentary'
  | 'fashion'
  | 'abstract';

export type CrowdLevel = 'empty' | 'quiet' | 'moderate' | 'busy' | 'crowded';
export type LightingCondition = 'golden_hour' | 'blue_hour' | 'harsh_midday' | 'overcast' | 'night' | 'sunrise';

export interface SunInfo {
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
  currentCondition: LightingCondition;
  sunAzimuth: number;
  sunAltitude: number;
}

export interface WeatherData {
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

export interface AirQuality {
  aqi: number;
  category: 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  pm25: number;
  pm10: number;
}

export interface FireRisk {
  level: 'low' | 'moderate' | 'high' | 'very_high' | 'extreme';
  score: number;
}

export interface PhotographyConditions {
  crowdLevel: CrowdLevel;
  crowdScore: number;
  lighting: SunInfo;
  weather: WeatherData;
  airQuality: AirQuality;
  fireRisk: FireRisk;
  bestTimeSlots: TimeSlot[];
  genreSuitability: GenreSuitability[];
  overallScore: number;
}

export interface TimeSlot {
  label: string;
  startHour: number;
  endHour: number;
  score: number;
  reason: string;
}

export interface GenreSuitability {
  genre: PhotoGenre;
  score: number;
  notes: string;
}

// ─── Location ────────────────────────────────────────────────────────────────

export interface Location {
  id: string;
  name: string;
  description: string;
  coordinates: LatLng;
  address: string;
  genres: PhotoGenre[];
  tags: string[];
  coverPhotoUrl?: string;
  submittedBy: string;
  submittedAt: Date;
  updatedAt: Date;
  favoriteCount: number;
  reviewCount: number;
  averageRating: number;
  conditions?: PhotographyConditions;
}

export interface LocationReport {
  id: string;
  locationId: string;
  authorId: string;
  authorName: string;
  authorAvatarUrl?: string;
  text: string;
  crowdLevel: CrowdLevel;
  lighting: LightingCondition;
  rating: number;
  photoUrls: string[];
  shotAt: Date;
  createdAt: Date;
  genres: PhotoGenre[];
  equipment?: string;
  settings?: string;
}

export interface LocationFormData {
  name: string;
  description: string;
  coordinates: LatLng;
  address: string;
  genres: PhotoGenre[];
  tags: string[];
}

// ─── User ─────────────────────────────────────────────────────────────────────

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  preferredGenres: PhotoGenre[];
  favoriteLocationIds: string[];
  followedLocationIds: string[];
  photoCount: number;
  reviewCount: number;
  joinedAt: Date;
}

// ─── Photo ─────────────────────────────────────────────────────────────────────

export interface Photo {
  id: string;
  locationId: string;
  locationName: string;
  authorId: string;
  authorName: string;
  authorAvatarUrl?: string;
  imageUrl: string;
  thumbnailUrl?: string;
  caption: string;
  genre: PhotoGenre;
  equipment?: string;
  settings?: string;
  lighting: LightingCondition;
  crowdLevel: CrowdLevel;
  shotAt: Date;
  uploadedAt: Date;
  likeCount: number;
  coordinates: LatLng;
}

// ─── API ─────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}
