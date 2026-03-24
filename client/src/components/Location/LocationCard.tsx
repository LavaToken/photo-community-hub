import { Link } from 'react-router-dom';
import type { Location } from '../../types';
import { getCrowdColor, getCrowdLevelLabel, getLightingLabel } from '../../utils/photography';
import styles from './LocationCard.module.css';

interface Props {
  location: Location;
}

export function LocationCard({ location }: Props) {
  const crowdLevel = location.conditions?.crowdLevel ?? 'moderate';
  const lighting = location.conditions?.lighting.currentCondition;

  return (
    <Link to={`/location/${location.id}`} className={styles.card}>
      <div className={styles.imageWrapper}>
        {location.coverPhotoUrl ? (
          <img src={location.coverPhotoUrl} alt={location.name} className={styles.image} />
        ) : (
          <div className={styles.imagePlaceholder}>&#9728;</div>
        )}
        <div className={styles.overlay}>
          <span className={styles.crowdBadge} style={{ background: getCrowdColor(crowdLevel) + '33', color: getCrowdColor(crowdLevel) }}>
            &#11044; {getCrowdLevelLabel(crowdLevel)}
          </span>
          {lighting && (
            <span className={styles.lightBadge}>
              &#9788; {getLightingLabel(lighting)}
            </span>
          )}
        </div>
      </div>

      <div className={styles.body}>
        <h3 className={styles.name}>{location.name}</h3>
        <p className={styles.address}>{location.address}</p>

        <div className={styles.genres}>
          {location.genres.slice(0, 3).map((g) => (
            <span key={g} className={styles.genre}>{g}</span>
          ))}
        </div>

        <div className={styles.meta}>
          <span>&#9733; {location.averageRating.toFixed(1)}</span>
          <span>{location.reviewCount} reviews</span>
          <span>&#9829; {location.favoriteCount}</span>
        </div>
      </div>
    </Link>
  );
}
