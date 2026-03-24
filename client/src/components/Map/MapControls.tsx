import { useMap } from 'react-leaflet';
import type { PhotoGenre } from '../../types';
import styles from './MapControls.module.css';

const GENRE_OPTIONS: PhotoGenre[] = [
  'street', 'portrait', 'landscape', 'macro', 'architecture', 'wildlife', 'astrophotography',
];

interface Props {
  onRecenter: () => void;
  selectedGenre: PhotoGenre | null;
  onGenreChange: (genre: PhotoGenre | null) => void;
  onAddLocation: () => void;
}

function ZoomButtons() {
  const map = useMap();
  return (
    <div className={styles.zoomGroup}>
      <button onClick={() => map.zoomIn()} className={styles.zoomBtn} aria-label="Zoom in">+</button>
      <button onClick={() => map.zoomOut()} className={styles.zoomBtn} aria-label="Zoom out">−</button>
    </div>
  );
}

export function MapControls({ onRecenter, selectedGenre, onGenreChange, onAddLocation }: Props) {
  return (
    <>
      <ZoomButtons />

      <div className={styles.topControls}>
        <div className={styles.genreFilter}>
          <button
            className={`${styles.genreChip} ${selectedGenre === null ? styles.activeChip : ''}`}
            onClick={() => onGenreChange(null)}
          >
            All
          </button>
          {GENRE_OPTIONS.map((g) => (
            <button
              key={g}
              className={`${styles.genreChip} ${selectedGenre === g ? styles.activeChip : ''}`}
              onClick={() => onGenreChange(selectedGenre === g ? null : g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.bottomControls}>
        <button onClick={onRecenter} className={styles.iconBtn} title="My location">
          &#9685;
        </button>
        <button onClick={onAddLocation} className={styles.addBtn} title="Add location">
          + Add Spot
        </button>
      </div>
    </>
  );
}
