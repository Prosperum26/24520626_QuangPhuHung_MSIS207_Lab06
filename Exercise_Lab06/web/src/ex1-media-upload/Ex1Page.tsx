import { useEffect, useState } from 'react';
import { AuthDialog } from '../ex0-feed-core/AuthDialog';
import { PostStream } from '../ex0-feed-core/PostStream';
import { usePusherDelta } from '../ex0-feed-core/usePusherDelta';
import styles from '../ex0-feed-core/Ex0.module.css';
import { getPosts } from '../lib/api';
import type { Post } from '../types/post';
import { MediaUpload } from './MediaUpload';

function Feed({ initial }: { initial: Post[] }) {
  const { posts, addPost } = usePusherDelta(initial);
  return (
    <>
      <MediaUpload onPosted={addPost} />
      <PostStream posts={posts} />
    </>
  );
}

export function Ex1Page() {
  const [initial, setInitial] = useState<Post[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getPosts(controller.signal)
      .then(setInitial)
      .catch(() => {
        if (!controller.signal.aborted) setError('Không tải được feed. API đã chạy chưa?');
      });
    return () => controller.abort();
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.row}>
        <h2>Upload bằng chứng</h2>
        <AuthDialog />
      </div>
      {error && <p role="alert">{error}</p>}
      {initial ? <Feed initial={initial} /> : !error && <p role="status">Đang tải…</p>}
    </div>
  );
}
