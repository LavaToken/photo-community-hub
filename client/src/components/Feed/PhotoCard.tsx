import { Link } from 'react-router-dom';
import type { Photo } from '../../types';
import { getLightingLabel, getCrowdLevelLabel } from '../../utils/photography';
import { formatRelativeTime, capitalise } from '../../utils/formatting';
import styles from './PhotoCard.module.css';

interface Props {
  photo: Photo;
  onLike?: (id: string) => void;
}

export function PhotoCard({ photo, onLike }: Props) {
  return (
    <article className={styles.card}>
      <Link to={`/location/${photo.locationId}`} className={styles.imageLink}>
        <img src={photo.imageUrl} alt={photo.caption} className={styles.image} loading="lazy" />
        <div className={styles.overlay}>
          <span className={styles.genre}>{capitalise(photo.genre)}</span>
          <span className={styles.lighting}>&#9788; {getLightingLabel(photo.lighting)}</span>
        </div>
      </Link>

      <div className={styles.body}>
        <div className={styles.authorRow}>
          {photo.authorAvatarUrl ? (
            <img src={photo.authorAvatarUrl} alt={photo.authorName} className={styles.avatar} />
          ) : (
            <div className={styles.avatarFallback}>{photo.authorName[0]}</div>
          )}
          <div>
            <div className={styles.authorName}>{photo.authorName}</div>
            <div className={styles.time}>{formatRelativeTime(photo.uploadedAt)}</div>
          </div>
        </div>

        {photo.caption && <p className={styles.caption}>{photo.caption}</p>}

        <div className={styles.meta}>
          <Link to={`/location/${photo.locationId}`} className={styles.locationLink}>
            &#9679; {photo.locationName}
          </Link>
          <span className={styles.crowd}>&#128101; {getCrowdLevelLabel(photo.crowdLevel)}</span>
        </div>

        {photo.settings && (
          <div className={styles.settings}>
            <span className={styles.settingsLabel}>Settings</span> {photo.settings}
          </div>
        )}

        <button className={styles.likeBtn} onClick={() => onLike?.(photo.id)}>
          &#9825; {photo.likeCount}
        </button>
      </div>
    </article>
  );
}
