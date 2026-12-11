import { useState } from 'react';
import type { PostProps } from '../types/post';
import styles from './Ex0.module.css';

export function PostCard({ post }: PostProps) {
  const [liked, setLiked] = useState(false);
  const [verified, setVerified] = useState(false);
  const [shared, setShared] = useState(false);

  async function share() {
    await navigator.clipboard?.writeText(post.mediaUrl);
    setShared(true);
  }

  return (
    <article className={styles.card}>
      <header className={styles.row}>
        <h3>{post.username}</h3>
        <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString('vi-VN')}</time>
      </header>
      <img src={post.mediaUrl} alt={post.caption} loading="lazy" width={640} height={360} />
      <p>{post.caption}</p>
      <div className={styles.row}>
        <button type="button" aria-pressed={liked} aria-label={`Thích bài của ${post.username}`} onClick={() => setLiked(!liked)}>
          Thích
        </button>
        <button type="button" aria-pressed={verified} aria-label={`Xác minh bài của ${post.username}`} onClick={() => setVerified(!verified)}>
          Xác minh
        </button>
        <button type="button" aria-label={`Chia sẻ bài của ${post.username}`} onClick={() => void share()}>
          Chia sẻ
        </button>
        <span role="status">{shared ? 'Đã chép link' : ''}</span>
      </div>
    </article>
  );
}
