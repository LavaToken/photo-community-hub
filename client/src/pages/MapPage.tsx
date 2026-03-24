import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapView } from '../components/Map/MapView';
import { MapControls } from '../components/Map/MapControls';
import { LocationForm } from '../components/Location/LocationForm';
import { LocationCard } from '../components/Location/LocationCard';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import { useGeolocation } from '../hooks/useGeolocation';
import { getLocations } from '../services/locations';
import type { Location, PhotoGenre } from '../types';
import styles from './MapPage.module.css';

export function MapPage() {
  const navigate = useNavigate();
  const { position: userPosition } = useGeolocation();
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<PhotoGenre | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLocations = async () => {
      setLoading(true);
      try {
        const res = await getLocations({
          lat: userPosition?.lat,
          lng: userPosition?.lng,
          genre: selectedGenre ?? undefined,
          limit: 50,
        });
        setLocations(res.data);
      } catch {
        // silently fail for initial load — map still shows
      } finally {
        setLoading(false);
      }
    };
    fetchLocations();
  }, [userPosition, selectedGenre]);

  const handleAddSuccess = (locationId: string) => {
    setShowForm(false);
    navigate(`/location/${locationId}`);
  };

  return (
    <div className={styles.layout}>
      {/* Map */}
      <div className={styles.mapArea}>
        {loading && (
          <div className={styles.loadingOverlay}>
            <LoadingSpinner label="Loading spots…" />
          </div>
        )}
        <MapView
          locations={locations}
          center={userPosition ?? undefined}
          onLocationSelect={setSelectedLocation}
          selectedLocationId={selectedLocation?.id}
          userPosition={userPosition}
        />
        <MapControls
          onRecenter={() => {}}
          selectedGenre={selectedGenre}
          onGenreChange={setSelectedGenre}
          onAddLocation={() => setShowForm(true)}
        />
      </div>

      {/* Sidebar */}
      <aside className={styles.sidebar}>
        {showForm ? (
          <LocationForm onSuccess={handleAddSuccess} onCancel={() => setShowForm(false)} />
        ) : selectedLocation ? (
          <div className={styles.sidebarContent}>
            <button className={styles.backBtn} onClick={() => setSelectedLocation(null)}>
              &#8592; All spots
            </button>
            <LocationCard location={selectedLocation} />
          </div>
        ) : (
          <div className={styles.sidebarContent}>
            <h2 className={styles.sidebarTitle}>
              {locations.length} Shooting Spot{locations.length !== 1 ? 's' : ''}
              {selectedGenre ? ` · ${selectedGenre}` : ''}
            </h2>
            <div className={styles.locationList}>
              {locations.map((loc) => (
                <LocationCard key={loc.id} location={loc} />
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
