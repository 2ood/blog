// The pre-redesign post list (paginated 2-column grid), kept for landscape
// viewports. Markup and styles are the legacy ones, unchanged.
import Link from 'next/link';
import { FaLock } from 'react-icons/fa';
import { getPostMeta } from '../../lib/postMeta';
import Text from '../text';
import styles from '../../styles/legacy.module.css';

function getPaginationRange(current, total, delta = 2) {
  const range = [];
  const left = Math.max(1, current - delta);
  const right = Math.min(total, current + delta);

  if (left > 1) {
    range.push(1);
    if (left > 2) range.push('...');
  }

  for (let i = left; i <= right; i++) {
    range.push(i);
  }

  if (right < total) {
    if (right < total - 1) range.push('...');
    range.push(total);
  }

  return range;
}

export function LegacyHeader() {
  return (
    <header className={styles.header}>
      <h2>이우드의 블로그</h2>
      <p>이우드의 글들을 모아둡니다.</p>
    </header>
  );
}

export function LegacyLoading() {
  return (
    <main className={styles.container}>
      <LegacyHeader />
      <h2 className={styles.heading}>All Posts</h2>
      <div className={styles.loaderWrapper}>
        <div className={styles.spinner} />
        <p className={styles.loadingText}>Loading posts...</p>
      </div>
    </main>
  );
}

export default function LegacyList({ posts, currentPage, totalPages }) {
  const range = getPaginationRange(currentPage, totalPages);

  return (
    <main className={styles.container}>
      <LegacyHeader />
      <h2 className={styles.heading}>
        All Posts (Page
        {currentPage}
        )
      </h2>
      <ol className={styles.posts}>
        {posts.map((post) => {
          const meta = getPostMeta(post);
          const date = new Date(meta.written).toLocaleString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
          });

          const card = (
            <>
              <h3 className={styles.postTitle}>
                <Text title={meta.title} />
                {meta.isUpcoming && <span className={styles.upcoming}>Upcoming</span>}
                {meta.isNew && <span className={styles.recent}>RECENT RELEASE</span>}
                {meta.isConfidential && <FaLock className={styles.lockIcon} />}
              </h3>
              <p className={styles.summary}>{meta.summary}</p>
              <div className={styles.cardInfoGroup}>
                <p className={styles.postDescription}>{date}</p>
              </div>
            </>
          );

          return (
            <li key={post.id} className={meta.isPublished ? styles.hovering : undefined}>
              {meta.isPublished
                ? <Link href={`/article/${meta.slug}`} className={styles.post}>{card}</Link>
                : <div className={styles.post}>{card}</div>}
            </li>
          );
        })}
      </ol>

      <div className={styles.pagination}>
        {currentPage > 1 && (
        <Link className={styles.pageButton} href={`/page/${currentPage - 1}`}>
          ←
        </Link>
        )}

        {range.map((item, i) => (item === '...' ? (
          <span key={`ellipsis-${i}`} className={styles.pageButton} style={{ pointerEvents: 'none' }}>
            ...
          </span>
        ) : (
          <Link
            key={item}
            href={`/page/${item}`}
            className={`${styles.pageButton} ${item === currentPage ? styles.currentPage : ''}`}
          >
            {item}
          </Link>
        )))}

        {currentPage < totalPages && (
        <Link className={styles.pageButton} href={`/page/${currentPage + 1}`}>
          →
        </Link>
        )}
      </div>
    </main>
  );
}
