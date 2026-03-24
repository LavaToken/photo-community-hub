import { useState, useEffect, useCallback } from 'react';
import { getLocationById, getLocationConditions } from '../services/locations';
import type { Location, PhotographyConditions } from '../types';

export function useLocation(id: string | undefined) {
  const [location, setLocation] = useState<Location | null>(null);
  const [conditions, setConditions] = useState<PhotographyConditions | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLocation = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [loc, cond] = await Promise.all([
        getLocationById(id),
        getLocationConditions(id),
      ]);
      setLocation(loc);
      setConditions(cond);
    } catch (err: unknown) {
      setError((err as { message?: string })?.message ?? 'Failed to load location');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  return { location, conditions, loading, error, refetch: fetchLocation };
}
