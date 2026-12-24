import { useRef } from 'react';
import type { Story } from '../types/post';
import styles from './StoriesCarousel.module.css';

// Dùng chung cho stories sự cố (HW1) và phản ứng fan (HW3).
export function StoriesCarousel({ stories, label = 'Stories sự cố' }: { stories: Story[]; label?: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const scroll = (direction: 1 | -1) => listRef.current?.scrollBy({ left: direction * 200, behavior: 'smooth' });

  return (
    <section aria-label={label} className={styles.carousel}>
      <button type="button" aria-label="Story trước" onClick={() => scroll(-1)}>
        ‹
      </button>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- vùng cuộn phải focus được để cuộn bằng phím (WCAG 2.1.1, axe scrollable-region-focusable) */}
      <ul ref={listRef} className={styles.stories} tabIndex={0} aria-label={label}>
        {stories.map((story) => (
          <li key={story._id} className={styles.story}>
            <strong>{story.username}</strong>
            <span>{story.title}</span>
            <time dateTime={story.createdAt}>{new Date(story.createdAt).toLocaleDateString('vi-VN')}</time>
          </li>
        ))}
      </ul>
      <button type="button" aria-label="Story sau" onClick={() => scroll(1)}>
        ›
      </button>
    </section>
  );
}
