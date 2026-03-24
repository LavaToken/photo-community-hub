import api from './api';
import type {
  Location,
  LocationFormData,
  LocationReport,
  PhotographyConditions,
  PaginatedResponse,
  ApiResponse,
} from '../types';

export async function getLocations(params?: {
  lat?: number;
  lng?: number;
  radius?: number;
  genre?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<Location>> {
  const { data } = await api.get<PaginatedResponse<Location>>('/locations', { params });
  return data;
}

export async function getLocationById(id: string): Promise<Location> {
  const { data } = await api.get<ApiResponse<Location>>(`/locations/${id}`);
  return data.data;
}

export async function createLocation(payload: LocationFormData): Promise<Location> {
  const { data } = await api.post<ApiResponse<Location>>('/locations', payload);
  return data.data;
}

export async function getLocationConditions(id: string): Promise<PhotographyConditions> {
  const { data } = await api.get<ApiResponse<PhotographyConditions>>(`/locations/${id}/conditions`);
  return data.data;
}

export async function getLocationReports(
  locationId: string,
  page = 1,
  limit = 10,
): Promise<PaginatedResponse<LocationReport>> {
  const { data } = await api.get<PaginatedResponse<LocationReport>>(
    `/locations/${locationId}/reports`,
    { params: { page, limit } },
  );
  return data;
}

export async function submitReport(
  locationId: string,
  report: Omit<LocationReport, 'id' | 'locationId' | 'authorId' | 'authorName' | 'createdAt'>,
  photoFiles?: File[],
): Promise<LocationReport> {
  const formData = new FormData();
  formData.append('data', JSON.stringify(report));
  photoFiles?.forEach((f) => formData.append('photos', f));
  const { data } = await api.post<ApiResponse<LocationReport>>(
    `/locations/${locationId}/reports`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return data.data;
}

export async function toggleFavorite(locationId: string): Promise<{ favorited: boolean }> {
  const { data } = await api.post<ApiResponse<{ favorited: boolean }>>(
    `/locations/${locationId}/favorite`,
  );
  return data.data;
}

export async function toggleFollow(locationId: string): Promise<{ following: boolean }> {
  const { data } = await api.post<ApiResponse<{ following: boolean }>>(
    `/locations/${locationId}/follow`,
  );
  return data.data;
}
