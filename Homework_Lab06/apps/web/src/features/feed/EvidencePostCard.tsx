import { useState } from 'react';
import type { Post } from '../../types/post';
import styles from './Feed.module.css';

// Slide 30: key đặt ở chỗ .map() bên ngoài, không đặt trong component.
export function EvidencePostCard({ post, pending = false }: { post: Post; pending?: boolean }) {
  const [verified, setVerified] = useState(false);

  return (
    <article className={styles.card} aria-busy={pending || undefined}>
      <header className={styles.row}>
        <h3>{post.username}</h3>
        {pending ? <span>Đang gửi…</span> : <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString('vi-VN')}</time>}
      </header>
      <img src={post.mediaUrl} alt={post.caption} loading="lazy" width={640} height={360} />
      <p>{post.caption}</p>
      <button
        type="button"
        aria-pressed={verified}
        aria-label={`Xác minh bằng chứng của ${post.username}`}
        disabled={pending}
        onClick={() => setVerified(!verified)}
      >
        {verified ? 'Đã xác minh' : 'Xác minh bằng chứng'}
      </button>
    </article>
  );
}
