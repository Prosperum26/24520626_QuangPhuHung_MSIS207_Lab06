import type { Post } from '../types/post';
import { PostCard } from './PostCard';
import styles from './Ex0.module.css';

export function PostStream({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return <p>Chưa có bằng chứng nào.</p>;
  return (
    <section aria-label="Bằng chứng" className={styles.stream}>
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </section>
  );
}
