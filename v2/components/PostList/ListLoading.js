import { ListHeader } from './PostList';
import { LegacyLoading } from './LegacyList';
import styles from '../../styles/index.module.css';

// Both loading states; CSS shows the one matching the viewport orientation.
export default function ListLoading() {
  return (
    <>
      <main className={styles.page} aria-busy="true">
        <ListHeader />
        <section className={styles.rowSection} aria-label="글 목록을 불러오는 중">
          <div className={styles.rowHeader}>
            <h2 className={styles.heading}>All posts</h2>
          </div>
          <div className={styles.row}>
            <div className={styles.slide}>
              <div className={`${styles.card} ${styles.skeleton}`}>
                <div className={styles.cardInner}>
                  <div className={`${styles.skeletonLine} ${styles.skeletonTitle}`} />
                  <div className={styles.skeletonLine} />
                  <div className={styles.skeletonLine} />
                  <div className={styles.skeletonLine} style={{ width: '60%' }} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <LegacyLoading />
    </>
  );
}
