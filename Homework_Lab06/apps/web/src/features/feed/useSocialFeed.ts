import { startTransition, useCallback, useEffect, useMemo, useOptimistic, useRef, useState } from 'react';
import { auth } from '../../lib/firebase';
import { usePusherEvent } from '../../lib/usePusherEvent';
import { PostSchema, type Post } from '../../types/post';
import { enqueue, listQueued, removeQueued } from './offlineQueue';
import { publishDraft, type Draft } from './publishDraft';

export interface FeedItem {
  post: Post;
  pending: boolean;
}

export interface FailedDraft extends Draft {
  error: string;
}

const TEMP = 'pending-';
function message(err: unknown) {
  // AbortSignal.timeout() ném DOMException tên TimeoutError (không phải lúc nào cũng là instanceof Error).
  if (typeof err === 'object' && err !== null && 'name' in err && err.name === 'TimeoutError') return 'Quá thời gian chờ server';
  return err instanceof Error ? err.message : 'Có lỗi xảy ra';
}

// HW1 delta feed + A1 (slide 36): useOptimistic, clientRequestId, rollback + thử lại, hàng đợi offline.
export function useSocialFeed(initialPosts: Post[]) {
  const [posts, setPosts] = useState(initialPosts);
  // Thẻ tạm chỉ sống trong transition: transition xong (thành công hay lỗi) thì React tự bỏ, tức là rollback.
  const [optimistic, addOptimistic] = useOptimistic(posts, (state: Post[], temp: Post) => [temp, ...state]);
  const [failed, setFailed] = useState<FailedDraft[]>([]);
  const [queued, setQueued] = useState(0);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');

  // Challenge B + A1: một bài có thể tới từ response POST, từ Pusher, hoặc gửi lại; dedupe theo _id và clientRequestId.
  const addPost = useCallback((doc: Post) => {
    setPosts((prev) =>
      prev.some((p) => p._id === doc._id || (doc.clientRequestId && p.clientRequestId === doc.clientRequestId)) ? prev : [doc, ...prev],
    );
  }, []);
  usePusherEvent('posts', 'inserted', PostSchema, addPost);

  const refreshQueued = useCallback(() => {
    listQueued()
      .then((items) => setQueued(items.length))
      .catch(() => {});
  }, []);

  const send = useCallback(
    (draft: Draft) => {
      const user = auth?.currentUser;
      if (!user) return setError('Hãy đăng nhập trước khi đăng bài.');
      setError('');
      setFailed((prev) => prev.filter((f) => f.clientRequestId !== draft.clientRequestId));
      if (!navigator.onLine) {
        void enqueue(draft).then(refreshQueued);
        return undefined;
      }
      startTransition(async () => {
        const preview = URL.createObjectURL(draft.file);
        addOptimistic({
          _id: `${TEMP}${draft.clientRequestId}`,
          clientRequestId: draft.clientRequestId,
          authorUid: user.uid,
          username: user.displayName ?? 'Bạn',
          caption: draft.caption,
          mediaUrl: preview,
          createdAt: new Date().toISOString(),
        });
        try {
          const post = await publishDraft(draft, setProgress);
          startTransition(() => addPost(post));
        } catch (err) {
          setFailed((prev) => [...prev, { ...draft, error: message(err) }]);
        } finally {
          setProgress(null);
          URL.revokeObjectURL(preview);
        }
      });
      return undefined;
    },
    [addOptimistic, addPost, refreshQueued],
  );

  const dismiss = useCallback((clientRequestId: string) => setFailed((prev) => prev.filter((f) => f.clientRequestId !== clientRequestId)), []);

  // Có mạng lại thì gửi hàng đợi, mỗi bài đúng một lần (server cũng chống trùng theo clientRequestId).
  // Cờ chặn 2 lần flush chạy song song (sự kiện online có thể tới liên tiếp) gửi cùng một bài hai lần.
  const flushing = useRef(false);
  const flush = useCallback(async () => {
    if (flushing.current || !navigator.onLine || !auth?.currentUser) return;
    flushing.current = true;
    try {
      for (const draft of await listQueued()) {
        try {
          addPost(await publishDraft(draft, () => {}));
          await removeQueued(draft.clientRequestId);
        } catch {
          break; // lỗi thì giữ lại trong hàng đợi, lần online sau thử tiếp
        }
      }
    } finally {
      flushing.current = false;
      refreshQueued();
    }
  }, [addPost, refreshQueued]);

  useEffect(() => {
    refreshQueued();
    const onOnline = () => void flush();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [flush, refreshQueued]);

  const items = useMemo<FeedItem[]>(
    () =>
      optimistic
        // Pusher tới trước khi transition xong: đã có bài thật cùng clientRequestId thì ẩn thẻ tạm.
        .filter((p) => !p._id.startsWith(TEMP) || !posts.some((q) => q.clientRequestId === p.clientRequestId))
        .map((post) => ({ post, pending: post._id.startsWith(TEMP) })),
    [optimistic, posts],
  );

  return { items, send, failed, dismiss, queued, progress, error, flush };
}
