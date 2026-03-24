import { useParams } from 'react-router-dom';
import { useLocation } from '../hooks/useLocation';
import { useAuth } from '../context/AuthContext';
import { LocationDetail } from '../components/Location/LocationDetail';
import { PhotoFeed } from '../components/Feed/PhotoFeed';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import { toggleFavorite } from '../services/locations';
import { useState } from 'react';
import styles from './LocationDetailPage.module.css';

export function LocationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { location, conditions, loading, error } = useLocation(id);
  const { user, profile, refreshProfile } = useAuth();
  const [favoriting, setFavoriting] = useState(false);

  const isFavorited = profile?.favoriteLocationIds.includes(id ?? '') ?? false;

  const handleFavorite = async () => {
    if (!user || !id) return;
    setFavoriting(true);
    try {
      await toggleFavorite(id);
      await refreshProfile();
    } finally {
      setFavoriting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.centered}>
        <LoadingSpinner size="lg" label="Loading location…" />
      </div>
    );
  }

  if (error || !location) {
    return (
      <div className={styles.centered}>
        <p className={styles.error}>{error ?? 'Location not found'}</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        <LocationDetail
          location={location}
          conditions={conditions}
          onFavorite={user ? handleFavorite : undefined}
          isFavorited={isFavorited}
        />
        <PhotoFeed locationId={id} title="Photos from this Spot" />
      </div>
    </div>
  );
}
