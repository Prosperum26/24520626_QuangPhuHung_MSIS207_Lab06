import type { Story, StoryProps } from '../types/post';
import styles from './Ex0.module.css';

function StoryItem({ story }: StoryProps) {
  return (
    <li className={styles.story}>
      <strong>{story.username}</strong>
      <span>{story.title}</span>
      <time dateTime={story.createdAt}>{new Date(story.createdAt).toLocaleDateString('vi-VN')}</time>
    </li>
  );
}

export function StoriesStrip({ stories }: { stories: Story[] }) {
  return (
    <section aria-label="Stories sự cố">
      <ul className={styles.stories}>
        {stories.map((story) => (
          <StoryItem key={story._id} story={story} />
        ))}
      </ul>
    </section>
  );
}
