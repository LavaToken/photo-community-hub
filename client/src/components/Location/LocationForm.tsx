import { useState } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';
import type { LocationFormData, PhotoGenre, LatLng } from '../../types';
import { createLocation } from '../../services/locations';
import styles from './LocationForm.module.css';

const GENRES: PhotoGenre[] = [
  'street', 'portrait', 'landscape', 'macro', 'architecture',
  'wildlife', 'astrophotography', 'documentary', 'fashion', 'abstract',
];

interface Props {
  onSuccess: (locationId: string) => void;
  onCancel: () => void;
}

export function LocationForm({ onSuccess, onCancel }: Props) {
  const [form, setForm] = useState<LocationFormData>({
    name: '',
    description: '',
    coordinates: { lat: 0, lng: 0 },
    address: '',
    genres: [],
    tags: [],
  });
  const [tagInput, setTagInput] = useState('');
  const [pickingOnMap, setPickingOnMap] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleGenre = (g: PhotoGenre) => {
    setForm((prev) => ({
      ...prev,
      genres: prev.genres.includes(g) ? prev.genres.filter((x) => x !== g) : [...prev.genres, g],
    }));
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, '_');
    if (t && !form.tags.includes(t)) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, t] }));
    }
    setTagInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Name is required'); return; }
    if (form.coordinates.lat === 0 && form.coordinates.lng === 0) {
      setError('Please pick a location on the map'); return;
    }
    if (form.genres.length === 0) { setError('Select at least one genre'); return; }

    setLoading(true);
    setError(null);
    try {
      const loc = await createLocation(form);
      onSuccess(loc.id);
    } catch (err: unknown) {
      setError((err as { message?: string })?.message ?? 'Failed to create location');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h2 className={styles.title}>Add New Shooting Spot</h2>

      {error && <div className={styles.error}>{error}</div>}

      <label className={styles.label}>
        Spot Name *
        <input
          className={styles.input}
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          placeholder="e.g. Brooklyn Bridge Lookout"
          maxLength={100}
          required
        />
      </label>

      <label className={styles.label}>
        Description
        <textarea
          className={styles.textarea}
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          placeholder="What makes this spot special? Best times, what to expect…"
          rows={4}
          maxLength={1000}
        />
      </label>

      <div className={styles.label}>
        Coordinates *
        <button
          type="button"
          className={`${styles.pickBtn} ${pickingOnMap ? styles.picking : ''}`}
          onClick={() => setPickingOnMap((p) => !p)}
        >
          {pickingOnMap ? '&#9654; Click on map to place pin' : '&#8982; Pick on Map'}
        </button>
        {form.coordinates.lat !== 0 && (
          <span className={styles.coordDisplay}>
            {form.coordinates.lat.toFixed(5)}, {form.coordinates.lng.toFixed(5)}
          </span>
        )}
        {pickingOnMap && (
          <MapClickHandler
            onPick={(c) => {
              setForm((p) => ({ ...p, coordinates: c }));
              setPickingOnMap(false);
            }}
          />
        )}
      </div>

      <label className={styles.label}>
        Street Address
        <input
          className={styles.input}
          value={form.address}
          onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
          placeholder="Neighbourhood or address (optional)"
          maxLength={200}
        />
      </label>

      <div className={styles.label}>
        Photography Genres *
        <div className={styles.genreGrid}>
          {GENRES.map((g) => (
            <button
              key={g}
              type="button"
              className={`${styles.genreChip} ${form.genres.includes(g) ? styles.selectedChip : ''}`}
              onClick={() => toggleGenre(g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.label}>
        Tags
        <div className={styles.tagRow}>
          <input
            className={styles.input}
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
            placeholder="Add tag and press Enter"
            maxLength={30}
          />
          <button type="button" className={styles.addTagBtn} onClick={addTag}>Add</button>
        </div>
        <div className={styles.tagList}>
          {form.tags.map((t) => (
            <span key={t} className={styles.tag}>
              #{t}
              <button type="button" onClick={() => setForm((p) => ({ ...p, tags: p.tags.filter((x) => x !== t) }))}>
                &times;
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.cancelBtn} onClick={onCancel}>Cancel</button>
        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? 'Submitting…' : 'Add Spot'}
        </button>
      </div>
    </form>
  );
}

function MapClickHandler({ onPick }: { onPick: (c: LatLng) => void }) {
  useMapEvents({
    click(e) { onPick({ lat: e.latlng.lat, lng: e.latlng.lng }); },
  });
  return null;
}
