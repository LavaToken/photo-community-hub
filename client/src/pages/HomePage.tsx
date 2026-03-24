import { Link } from 'react-router-dom';
import styles from './HomePage.module.css';

const FEATURES = [
  {
    icon: '&#9728;',
    title: 'Real-Time Light Windows',
    desc: 'See golden hour, blue hour, and current sun position for every spot—never miss the perfect light.',
  },
  {
    icon: '&#128101;',
    title: 'Live Crowd Data',
    desc: 'Know how busy a location is before you travel. Empty, quiet, or packed—plan accordingly.',
  },
  {
    icon: '&#127760;',
    title: 'Genre-Filtered Map',
    desc: 'Filter spots by street, landscape, architecture, astro, and more to find your perfect match.',
  },
  {
    icon: '&#128247;',
    title: 'Community Photos',
    desc: 'Browse photos shot at each location with full metadata—gear, settings, time, conditions.',
  },
  {
    icon: '&#9729;',
    title: 'Air Quality & Fire Risk',
    desc: 'Secondary safety data so you can decide if the air is clear enough for long-exposure landscape work.',
  },
  {
    icon: '&#9825;',
    title: 'Save Favorite Spots',
    desc: 'Build your personal shooting bucket list and get notified when conditions are perfect.',
  },
];

export function HomePage() {
  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroTag}>For photographers, by photographers</div>
          <h1 className={styles.heroTitle}>
            Find your next
            <br />
            <span className={styles.heroAccent}>perfect shot</span>
          </h1>
          <p className={styles.heroDesc}>
            Discover shooting locations with real-time lighting conditions, crowd levels,
            and photography-specific data. Contributed by a community of passionate photographers.
          </p>
          <div className={styles.heroActions}>
            <Link to="/map" className={styles.primaryCta}>Explore the Map</Link>
            <Link to="/feed" className={styles.secondaryCta}>Browse Photos</Link>
          </div>
        </div>
        <div className={styles.heroVisual} aria-hidden="true">
          <div className={styles.orb} />
          <div className={styles.orbInner} />
          <span className={styles.sunIcon}>&#9728;</span>
        </div>
      </section>

      {/* Features */}
      <section className={styles.features}>
        <h2 className={styles.featuresTitle}>Everything a photographer needs</h2>
        <div className={styles.featureGrid}>
          {FEATURES.map((f) => (
            <div key={f.title} className={styles.featureCard}>
              <div className={styles.featureIcon} dangerouslySetInnerHTML={{ __html: f.icon }} />
              <h3 className={styles.featureName}>{f.title}</h3>
              <p className={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className={styles.ctaSection}>
        <h2 className={styles.ctaTitle}>Join the community</h2>
        <p className={styles.ctaDesc}>
          Share your favourite shooting spots, upload photos with conditions, and help fellow photographers
          discover great light.
        </p>
        <Link to="/auth" className={styles.primaryCta}>Create free account</Link>
      </section>
    </div>
  );
}
