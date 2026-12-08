'use client';

import {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';
import styles from '../../styles/index.module.css';

// One horizontal row of full-viewport slides, one post each. Scrolling snaps to
// every slide; ← → buttons and the arrow / Home / End keys move between them.
export default function PostRow({ count, children }) {
  const rowRef = useRef(null);
  const [index, setIndex] = useState(0);

  // Slide the last button/key press is heading to. Repeated presses step on from
  // here instead of from the half-finished smooth scroll.
  const targetRef = useRef(null);

  const currentIndex = useCallback(() => {
    const row = rowRef.current;
    return row.clientWidth ? Math.round(row.scrollLeft / row.clientWidth) : 0;
  }, []);

  // `instant` is for Home/End: smooth-scrolling past ~190 slides takes seconds.
  const goTo = useCallback((next, instant = false) => {
    const row = rowRef.current;
    const clamped = Math.min(count - 1, Math.max(0, next));
    const smooth = !instant && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    targetRef.current = smooth ? clamped : null;
    row.scrollTo({ left: clamped * row.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
  }, [count]);

  const step = useCallback((direction) => {
    goTo((targetRef.current ?? currentIndex()) + direction);
  }, [goTo, currentIndex]);

  useEffect(() => {
    const row = rowRef.current;
    const onScroll = () => setIndex(currentIndex());
    // An interrupted smooth scroll also fires scrollend, so only forget the
    // target once it is reached, or when the reader scrolls the row themself.
    const onScrollEnd = () => {
      if (targetRef.current === currentIndex()) targetRef.current = null;
    };
    const onUserScroll = () => { targetRef.current = null; };
    const onKey = (e) => {
      // Hidden in landscape (legacy grid shown): leave the keys to the page.
      if (!row.clientWidth) return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const actions = {
        ArrowLeft: () => step(-1),
        ArrowRight: () => step(1),
        Home: () => goTo(0, true),
        End: () => goTo(count - 1, true),
      };
      if (actions[e.key]) {
        e.preventDefault();
        actions[e.key]();
      }
    };

    onScroll();
    row.addEventListener('scroll', onScroll, { passive: true });
    row.addEventListener('scrollend', onScrollEnd);
    row.addEventListener('pointerdown', onUserScroll, { passive: true });
    row.addEventListener('wheel', onUserScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      row.removeEventListener('scroll', onScroll);
      row.removeEventListener('scrollend', onScrollEnd);
      row.removeEventListener('pointerdown', onUserScroll);
      row.removeEventListener('wheel', onUserScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, [count, currentIndex, goTo, step]);

  return (
    <section className={styles.rowSection} aria-label={`All posts · ${count}`}>
      <div className={styles.rowHeader}>
        <h2 className={styles.heading}>
          All posts
          <span className={styles.counter} aria-live="polite">
            {index + 1} / {count}
          </span>
        </h2>
        <div className={styles.rowButtons}>
          <button
            type="button"
            className={styles.rowButton}
            onClick={() => step(-1)}
            disabled={index === 0}
            aria-label="이전 글 보기"
            title="이전 글 보기 (←)"
          >
            <IoChevronBack aria-hidden />
          </button>
          <button
            type="button"
            className={styles.rowButton}
            onClick={() => step(1)}
            disabled={index >= count - 1}
            aria-label="다음 글 보기"
            title="다음 글 보기 (→)"
          >
            <IoChevronForward aria-hidden />
          </button>
        </div>
      </div>
      <ol ref={rowRef} className={styles.row}>
        {children}
      </ol>
    </section>
  );
}
