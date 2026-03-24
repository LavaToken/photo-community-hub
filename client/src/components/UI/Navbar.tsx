import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { logout } from '../../services/auth';
import styles from './Navbar.module.css';

export function Navbar() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <span className={styles.brandIcon}>&#9728;</span>
          PhotoHub
        </Link>

        <nav className={styles.nav}>
          <NavLink to="/map" className={({ isActive }) => isActive ? styles.activeLink : styles.link}>
            Map
          </NavLink>
          <NavLink to="/feed" className={({ isActive }) => isActive ? styles.activeLink : styles.link}>
            Feed
          </NavLink>
          {user && (
            <NavLink to="/profile" className={({ isActive }) => isActive ? styles.activeLink : styles.link}>
              Profile
            </NavLink>
          )}
        </nav>

        <div className={styles.actions}>
          {user ? (
            <>
              <span className={styles.username}>
                {profile?.displayName ?? user.displayName ?? 'Photographer'}
              </span>
              <button onClick={handleLogout} className={styles.logoutBtn}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/auth" className={styles.loginBtn}>
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
