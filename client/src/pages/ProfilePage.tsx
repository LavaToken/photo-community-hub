import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile } from '../services/auth';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import type { PhotoGenre } from '../types';
import { capitalise } from '../utils/formatting';
import styles from './ProfilePage.module.css';

const GENRES: PhotoGenre[] = [
  'street', 'portrait', 'landscape', 'macro', 'architecture',
  'wildlife', 'astrophotography', 'documentary', 'fashion', 'abstract',
];

export function ProfilePage() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [preferredGenres, setPreferredGenres] = useState<PhotoGenre[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) {
    return <div className={styles.centered}><LoadingSpinner size="lg" /></div>;
  }

  if (!user) return <Navigate to="/auth" replace />;

  const startEdit = () => {
    setDisplayName(profile?.displayName ?? '');
    setBio(profile?.bio ?? '');
    setPreferredGenres(profile?.preferredGenres ?? []);
    setEditing(true);
    setError(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await updateUserProfile(user.uid, { displayName, bio, preferredGenres });
      await refreshProfile();
      setEditing(false);
    } catch (err: unknown) {
      setError((err as { message?: string })?.message ?? 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const toggleGenre = (g: PhotoGenre) => {
    setPreferredGenres((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g],
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* Avatar */}
        <div className={styles.avatarSection}>
          {user.photoURL ? (
            <img src={user.photoURL} alt="Avatar" className={styles.avatar} />
          ) : (
            <div className={styles.avatarFallback}>
              {(profile?.displayName ?? user.displayName ?? 'P')[0].toUpperCase()}
            </div>
          )}
        </div>

        {editing ? (
          <div className={styles.editForm}>
            {error && <div className={styles.error}>{error}</div>}
            <label className={styles.label}>
              Display Name
              <input
                className={styles.input}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={50}
              />
            </label>
            <label className={styles.label}>
              Bio
              <textarea
                className={styles.textarea}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="Tell the community about your photography style…"
              />
            </label>
            <div className={styles.label}>
              Preferred Genres
              <div className={styles.genreGrid}>
                {GENRES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`${styles.genreChip} ${preferredGenres.includes(g) ? styles.selected : ''}`}
                    onClick={() => toggleGenre(g)}
                  >
                    {capitalise(g)}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.editActions}>
              <button className={styles.cancelBtn} onClick={() => setEditing(false)}>Cancel</button>
              <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save Profile'}
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.viewProfile}>
            <h1 className={styles.name}>{profile?.displayName ?? user.displayName}</h1>
            <p className={styles.email}>{user.email}</p>
            {profile?.bio && <p className={styles.bio}>{profile.bio}</p>}

            {(profile?.preferredGenres.length ?? 0) > 0 && (
              <div className={styles.genres}>
                {profile!.preferredGenres.map((g) => (
                  <span key={g} className={styles.genre}>{capitalise(g)}</span>
                ))}
              </div>
            )}

            <div className={styles.stats}>
              <div className={styles.stat}>
                <div className={styles.statValue}>{profile?.photoCount ?? 0}</div>
                <div className={styles.statLabel}>Photos</div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statValue}>{profile?.reviewCount ?? 0}</div>
                <div className={styles.statLabel}>Reviews</div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statValue}>{profile?.favoriteLocationIds.length ?? 0}</div>
                <div className={styles.statLabel}>Saved Spots</div>
              </div>
            </div>

            <button className={styles.editBtn} onClick={startEdit}>Edit Profile</button>
          </div>
        )}
      </div>
    </div>
  );
}
