import Link from 'next/link';
import { FaLock } from 'react-icons/fa';
import { getListedPosts, getPostPreviews } from '../../lib/notion';
import { getPostMeta } from '../../lib/postMeta';
import Text from '../text';
import PostRow from './PostRow';
import LegacyList from './LegacyList';
import styles from '../../styles/index.module.css';

export function ListHeader() {
  return (
    <header className={styles.header}>
      <h1 className={styles.siteTitle}>이우드의 블로그</h1>
      <p className={styles.tagline}>이우드의 글들을 모아둡니다.</p>
    </header>
  );
}

function formatDate(written) {
  if (!written) return null;
  return new Date(written).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function PostCard({ meta, preview }) {
  const date = formatDate(meta.written);
  const body = (
    <div className={styles.cardInner}>
      <h3 className={styles.cardTitle}><Text title={meta.title} /></h3>
      {/* One body slot under the divider: the opening paragraphs of a public post,
          or the summary in their place (upcoming, confidential, no text found). */}
      {preview?.length > 0 ? (
        <div className={styles.cardPreview} aria-label="본문 미리보기">
          {preview.map((text, i) => <p key={i}>{text}</p>)}
        </div>
      ) : meta.summary && (
        <div className={`${styles.cardPreview} ${styles.cardSummary}`}>
          <p>{meta.summary}</p>
        </div>
      )}
      <div className={styles.cardFooter}>
        {date && <time dateTime={meta.written}>{date}</time>}
        <span className={styles.badges}>
          {meta.isUpcoming && <span className={styles.upcoming}>Upcoming</span>}
          {meta.isNew && <span className={styles.recent}>New</span>}
          {meta.isConfidential && <FaLock className={styles.lockIcon} aria-label="비공개 글" />}
        </span>
      </div>
    </div>
  );

  return meta.isPublished
    ? <Link href={`/article/${meta.slug}`} className={styles.card}>{body}</Link>
    : <div className={`${styles.card} ${styles.cardDisabled}`} aria-disabled="true">{body}</div>;
}

const POSTS_PER_PAGE = parseInt(process.env.POSTS_PER_PAGE || '5', 10);

export function getTotalPages(postCount) {
  return Math.max(1, Math.ceil(postCount / POSTS_PER_PAGE));
}

// Renders both layouts; CSS shows one by orientation (no JS, no layout flash):
// portrait -> one row of full-viewport slides with every post,
// landscape -> the legacy paginated grid, at `page`.
export default async function PostList({ page = 1 }) {
  const posts = await getListedPosts();
  const previews = await getPostPreviews(posts);
  const metas = posts.map((post) => ({ id: post.id, ...getPostMeta(post) }));
  const start = (page - 1) * POSTS_PER_PAGE;

  return (
    <>
      <main className={styles.page}>
        <ListHeader />
        {metas.length === 0 ? (
          <p className={styles.empty}>아직 글이 없습니다.</p>
        ) : (
          <PostRow count={metas.length}>
            {metas.map((meta) => (
              <li key={meta.id} className={styles.slide}>
                <PostCard meta={meta} preview={previews.get(meta.id)} />
              </li>
            ))}
          </PostRow>
        )}
      </main>
      <LegacyList
        posts={posts.slice(start, start + POSTS_PER_PAGE)}
        currentPage={page}
        totalPages={getTotalPages(posts.length)}
      />
    </>
  );
}
