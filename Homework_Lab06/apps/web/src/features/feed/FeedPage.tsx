import { useEffect, useState } from 'react';
import { StoriesCarousel } from '../../app/StoriesCarousel';
import { getPosts } from '../../lib/api';
import type { Post } from '../../types/post';
import { EvidencePostCard } from './EvidencePostCard';
import styles from './Feed.module.css';
import { incidentStories } from './stories';
import { UploadComposer } from './UploadComposer';
import { useSocialFeed } from './useSocialFeed';

function Feed({ initial }: { initial: Post[] }) {
  const { items, addPending, confirm, drop } = useSocialFeed(initial);
  return (
    <>
      <UploadComposer onPending={addPending} onPosted={confirm} onFailed={drop} />
      {items.length === 0 ? (
        <p>Chưa có bằng chứng nào.</p>
      ) : (
        <section aria-label="Bằng chứng" className={styles.stream}>
          {items.map(({ post, pending }) => (
            <EvidencePostCard key={post._id} post={post} pending={pending} />
          ))}
        </section>
      )}
    </>
  );
}

export function FeedPage() {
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
      <h2>#JusticeForHimassTanVuu · Evidence Feed</h2>
      <StoriesCarousel stories={incidentStories} />
      {error && <p role="alert">{error}</p>}
      {initial ? <Feed initial={initial} /> : !error && <p role="status">Đang tải…</p>}
    </div>
  );
}
