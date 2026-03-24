import { useState, useEffect } from 'react';
import type { LatLng } from '../types';

interface GeolocationState {
  position: LatLng | null;
  error: string | null;
  loading: boolean;
}

export function useGeolocation(watch = false): GeolocationState {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setState({ position: null, error: 'Geolocation is not supported', loading: false });
      return;
    }

    const onSuccess = ({ coords }: GeolocationPosition) => {
      setState({
        position: { lat: coords.latitude, lng: coords.longitude },
        error: null,
        loading: false,
      });
    };

    const onError = (err: GeolocationPositionError) => {
      setState({ position: null, error: err.message, loading: false });
    };

    const options: PositionOptions = { enableHighAccuracy: true, timeout: 10000 };

    if (watch) {
      const id = navigator.geolocation.watchPosition(onSuccess, onError, options);
      return () => navigator.geolocation.clearWatch(id);
    } else {
      navigator.geolocation.getCurrentPosition(onSuccess, onError, options);
    }
  }, [watch]);

  return state;
}
