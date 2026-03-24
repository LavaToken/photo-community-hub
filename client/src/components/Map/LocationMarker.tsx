import L from 'leaflet';
import { Marker, Popup } from 'react-leaflet';
import type { Location } from '../../types';
import { getCrowdColor, getCrowdLevelLabel } from '../../utils/photography';
import styles from './LocationMarker.module.css';

interface Props {
  location: Location;
  isSelected?: boolean;
  onSelect?: (location: Location) => void;
}

function createIcon(color: string, isSelected: boolean) {
  const size = isSelected ? 36 : 28;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 36 36">
      <circle cx="18" cy="18" r="14" fill="${color}" fill-opacity="0.9" stroke="white" stroke-width="2.5"/>
      <circle cx="18" cy="18" r="6" fill="white" fill-opacity="0.9"/>
      ${isSelected ? '<circle cx="18" cy="18" r="17" fill="none" stroke="white" stroke-width="1.5" stroke-dasharray="4 2"/>' : ''}
    </svg>
  `.trim();

  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export function LocationMarker({ location, isSelected = false, onSelect }: Props) {
  const crowdLevel = location.conditions?.crowdLevel ?? 'moderate';
  const crowdColor = getCrowdColor(crowdLevel);
  const icon = createIcon(crowdColor, isSelected);

  return (
    <Marker
      position={[location.coordinates.lat, location.coordinates.lng]}
      icon={icon}
      eventHandlers={{ click: () => onSelect?.(location) }}
    >
      <Popup className={styles.popup} maxWidth={260} closeButton={false}>
        <div className={styles.popupInner}>
          {location.coverPhotoUrl && (
            <img src={location.coverPhotoUrl} alt={location.name} className={styles.coverImage} />
          )}
          <div className={styles.content}>
            <h3 className={styles.name}>{location.name}</h3>
            <div className={styles.badges}>
              <span className={styles.crowd} style={{ color: crowdColor }}>
                &#11044; {getCrowdLevelLabel(crowdLevel)}
              </span>
              {location.genres.slice(0, 2).map((g) => (
                <span key={g} className={styles.genre}>{g}</span>
              ))}
            </div>
            <p className={styles.rating}>
              &#9733; {location.averageRating.toFixed(1)} · {location.reviewCount} reviews
            </p>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}
