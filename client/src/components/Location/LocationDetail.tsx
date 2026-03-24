import type { Location, PhotographyConditions } from '../../types';
import {
  getCrowdColor,
  getCrowdLevelLabel,
  getLightingLabel,
  getLightingScore,
  formatTime,
} from '../../utils/photography';
import { formatTemperature, getAirQualityColor, getFireRiskColor, capitalise } from '../../utils/formatting';
import styles from './LocationDetail.module.css';

interface Props {
  location: Location;
  conditions: PhotographyConditions | null;
  onFavorite?: () => void;
  isFavorited?: boolean;
}

export function LocationDetail({ location, conditions, onFavorite, isFavorited }: Props) {
  const lighting = conditions?.lighting;
  const weather = conditions?.weather;
  const crowd = conditions?.crowdLevel ?? 'moderate';

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        {location.coverPhotoUrl && (
          <img src={location.coverPhotoUrl} alt={location.name} className={styles.hero} />
        )}
        <div className={styles.headerContent}>
          <h1 className={styles.name}>{location.name}</h1>
          <p className={styles.address}>{location.address}</p>
          <div className={styles.genres}>
            {location.genres.map((g) => (
              <span key={g} className={styles.genre}>{g}</span>
            ))}
          </div>
          <button
            onClick={onFavorite}
            className={`${styles.favoriteBtn} ${isFavorited ? styles.favorited : ''}`}
          >
            {isFavorited ? '&#9829; Saved' : '&#9825; Save Spot'}
          </button>
        </div>
      </div>

      {/* Real-time conditions */}
      {conditions && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Current Conditions</h2>

          <div className={styles.conditionGrid}>
            <div className={styles.condCard}>
              <div className={styles.condLabel}>Crowd Level</div>
              <div className={styles.condValue} style={{ color: getCrowdColor(crowd) }}>
                {getCrowdLevelLabel(crowd)}
              </div>
              <div className={styles.condBar}>
                <div
                  className={styles.condBarFill}
                  style={{ width: `${conditions.crowdScore}%`, background: getCrowdColor(crowd) }}
                />
              </div>
            </div>

            {lighting && (
              <div className={styles.condCard}>
                <div className={styles.condLabel}>Lighting</div>
                <div className={styles.condValue} style={{ color: '#f59e0b' }}>
                  {getLightingLabel(lighting.currentCondition)}
                </div>
                <div className={styles.condSubtext}>
                  Sun at {lighting.sunAltitude.toFixed(0)}° altitude · {lighting.sunAzimuth.toFixed(0)}° azimuth
                </div>
              </div>
            )}

            {weather && (
              <div className={styles.condCard}>
                <div className={styles.condLabel}>Weather</div>
                <div className={styles.condValue}>{formatTemperature(weather.temperature)}</div>
                <div className={styles.condSubtext}>{weather.condition} · {weather.cloudCover}% clouds</div>
              </div>
            )}

            <div className={styles.condCard}>
              <div className={styles.condLabel}>Photography Score</div>
              <div className={styles.condValue} style={{ color: '#22c55e' }}>
                {conditions.overallScore}/100
              </div>
              <div className={styles.condBar}>
                <div
                  className={styles.condBarFill}
                  style={{ width: `${conditions.overallScore}%`, background: '#22c55e' }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Golden/Blue hour times */}
      {lighting && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Today's Light Windows</h2>
          <div className={styles.timeGrid}>
            <div className={styles.timeCard}>
              <div className={styles.timeLabel}>&#9728; Golden Hour (AM)</div>
              <div className={styles.timeRange}>
                {formatTime(lighting.goldenHourMorningStart)} – {formatTime(lighting.goldenHourMorningEnd)}
              </div>
            </div>
            <div className={styles.timeCard}>
              <div className={styles.timeLabel}>&#9790; Blue Hour (AM)</div>
              <div className={styles.timeRange}>
                {formatTime(lighting.blueHourMorningStart)} – {formatTime(lighting.blueHourMorningEnd)}
              </div>
            </div>
            <div className={styles.timeCard}>
              <div className={styles.timeLabel}>&#9728; Golden Hour (PM)</div>
              <div className={styles.timeRange}>
                {formatTime(lighting.goldenHourEveningStart)} – {formatTime(lighting.goldenHourEveningEnd)}
              </div>
            </div>
            <div className={styles.timeCard}>
              <div className={styles.timeLabel}>&#9790; Blue Hour (PM)</div>
              <div className={styles.timeRange}>
                {formatTime(lighting.blueHourEveningStart)} – {formatTime(lighting.blueHourEveningEnd)}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Genre suitability */}
      {conditions?.genreSuitability && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Genre Suitability Right Now</h2>
          <div className={styles.genreList}>
            {conditions.genreSuitability.sort((a, b) => b.score - a.score).map(({ genre, score, notes }) => (
              <div key={genre} className={styles.genreRow}>
                <div className={styles.genreRowName}>{capitalise(genre)}</div>
                <div className={styles.genreBarWrap}>
                  <div
                    className={styles.genreBarFill}
                    style={{
                      width: `${score}%`,
                      background: score >= 80 ? '#22c55e' : score >= 50 ? '#facc15' : '#ef4444',
                    }}
                  />
                </div>
                <div className={styles.genreScore}>{score}</div>
                <div className={styles.genreNotes}>{notes}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Safety data */}
      {conditions && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Safety & Environment</h2>
          <div className={styles.safetyGrid}>
            <div className={styles.safetyCard}>
              <div className={styles.condLabel}>Air Quality (AQI)</div>
              <div
                className={styles.condValue}
                style={{ color: getAirQualityColor(conditions.airQuality.category) }}
              >
                {conditions.airQuality.aqi} — {conditions.airQuality.category}
              </div>
            </div>
            <div className={styles.safetyCard}>
              <div className={styles.condLabel}>Fire Risk</div>
              <div
                className={styles.condValue}
                style={{ color: getFireRiskColor(conditions.fireRisk.level) }}
              >
                {capitalise(conditions.fireRisk.level)}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Description */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>About this Spot</h2>
        <p className={styles.description}>{location.description}</p>
        {location.tags.length > 0 && (
          <div className={styles.tags}>
            {location.tags.map((t) => (
              <span key={t} className={styles.tag}>#{t}</span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
