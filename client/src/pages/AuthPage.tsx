import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginWithEmail, registerWithEmail, loginWithGoogle, resetPassword } from '../services/auth';
import styles from './AuthPage.module.css';

type Mode = 'login' | 'register' | 'reset';

export function AuthPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/map" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
        navigate('/map');
      } else if (mode === 'register') {
        if (!displayName.trim()) { setError('Display name is required'); return; }
        await registerWithEmail(email, password, displayName);
        navigate('/map');
      } else {
        await resetPassword(email);
        setResetSent(true);
      }
    } catch (err: unknown) {
      setError((err as { message?: string })?.message ?? 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate('/map');
    } catch (err: unknown) {
      setError((err as { message?: string })?.message ?? 'Google sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>&#9728;</span>
          PhotoHub
        </div>

        <h1 className={styles.title}>
          {mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Reset password'}
        </h1>

        {error && <div className={styles.error}>{error}</div>}
        {resetSent && (
          <div className={styles.success}>
            Check your email for a password reset link.
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          {mode === 'register' && (
            <input
              className={styles.input}
              type="text"
              placeholder="Display name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              maxLength={50}
            />
          )}
          <input
            className={styles.input}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          {mode !== 'reset' && (
            <input
              className={styles.input}
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            />
          )}
          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Send reset link'}
          </button>
        </form>

        {mode !== 'reset' && (
          <>
            <div className={styles.divider}><span>or</span></div>
            <button className={styles.googleBtn} onClick={handleGoogle} disabled={submitting}>
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              Continue with Google
            </button>
          </>
        )}

        <div className={styles.switchRow}>
          {mode === 'login' && (
            <>
              <button className={styles.switchBtn} onClick={() => setMode('register')}>Create account</button>
              <button className={styles.switchBtn} onClick={() => setMode('reset')}>Forgot password?</button>
            </>
          )}
          {mode === 'register' && (
            <button className={styles.switchBtn} onClick={() => setMode('login')}>Already have an account?</button>
          )}
          {mode === 'reset' && (
            <button className={styles.switchBtn} onClick={() => setMode('login')}>Back to sign in</button>
          )}
        </div>
      </div>
    </div>
  );
}
