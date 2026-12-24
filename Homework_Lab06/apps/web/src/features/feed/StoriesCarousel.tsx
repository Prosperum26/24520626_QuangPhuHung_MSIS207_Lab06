import { useRef } from 'react';
import type { Story } from '../../types/post';
import styles from './Feed.module.css';

export function StoriesCarousel({ stories }: { stories: Story[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const scroll = (direction: 1 | -1) => listRef.current?.scrollBy({ left: direction * 200, behavior: 'smooth' });

  return (
    <section aria-label="Stories sự cố" className={styles.carousel}>
      <button type="button" aria-label="Story trước" onClick={() => scroll(-1)}>
        ‹
      </button>
      <ul ref={listRef} className={styles.stories}>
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
