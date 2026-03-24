import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import type { Photo, PaginatedResponse } from '../../types';
import { PhotoCard } from './PhotoCard';
import { LoadingSpinner } from '../UI/LoadingSpinner';
import styles from './PhotoFeed.module.css';

interface Props {
  locationId?: string;
  title?: string;
}

export function PhotoFeed({ locationId, title = 'Recent Photos' }: Props) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const loadPhotos = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page: p, limit: 12 };
      if (locationId) params.locationId = locationId;
      const { data } = await api.get<PaginatedResponse<Photo>>('/photos', { params });
      setPhotos((prev) => (p === 1 ? data.data : [...prev, ...data.data]));
      setHasMore(data.hasMore);
    } finally {
      setLoading(false);
    }
  }, [locationId]);

  useEffect(() => {
    setPage(1);
    setPhotos([]);
    loadPhotos(1);
  }, [locationId, loadPhotos]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    loadPhotos(next);
  };

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{title}</h2>

      {photos.length === 0 && !loading && (
        <div className={styles.empty}>
          No photos yet — be the first to share one from this spot!
        </div>
      )}

      <div className={styles.grid}>
        {photos.map((p) => <PhotoCard key={p.id} photo={p} />)}
      </div>

      {loading && <div className={styles.spinnerWrap}><LoadingSpinner /></div>}

      {hasMore && !loading && (
        <button className={styles.loadMore} onClick={loadMore}>
          Load more
        </button>
      )}
    </section>
  );
}
