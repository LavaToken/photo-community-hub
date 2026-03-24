import { PhotoFeed } from '../components/Feed/PhotoFeed';
import styles from './FeedPage.module.css';

export function FeedPage() {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Community Feed</h1>
        <p className={styles.subtitle}>
          Recent photos from shooting spots followed by photographers like you
        </p>
      </div>
      <PhotoFeed title="Latest Shots" />
    </div>
  );
}
