import Pusher from 'pusher-js';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PostSchema, type Post } from '../../types/post';

export interface FeedItem {
  post: Post;
  pending: boolean;
}

// Delta feed (slide 23) + optimistic cơ bản: thẻ tạm nằm riêng, có bài thật thì bỏ thẻ tạm.
export function useSocialFeed(initialPosts: Post[]) {
  const [posts, setPosts] = useState(initialPosts);
  const [pending, setPending] = useState<Post[]>([]);

  // Challenge B: dedupe nguyên tử theo _id, dù bài đến từ Pusher hay từ response POST.
  const addPost = useCallback((doc: Post) => {
    setPosts((prev) => (prev.some((p) => p._id === doc._id) ? prev : [doc, ...prev]));
  }, []);

  const addPending = useCallback((temp: Post) => setPending((prev) => [temp, ...prev]), []);
  const drop = useCallback((tempId: string) => setPending((prev) => prev.filter((p) => p._id !== tempId)), []);
  const confirm = useCallback(
    (tempId: string, real: Post) => {
      drop(tempId);
      addPost(real);
    },
    [addPost, drop],
  );

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    if (!key) return undefined;
    const pusher = new Pusher(key, { cluster: import.meta.env.VITE_PUSHER_CLUSTER ?? 'ap1' });
    const channel = pusher.subscribe('posts');
    channel.bind('inserted', (raw: unknown) => {
      const parsed = PostSchema.safeParse(raw);
      if (parsed.success) addPost(parsed.data);
    });
    return () => {
      channel.unbind_all();
      pusher.unsubscribe('posts');
      pusher.disconnect();
    };
  }, [addPost]);

  const items = useMemo<FeedItem[]>(
    () => [...pending.map((post) => ({ post, pending: true })), ...posts.map((post) => ({ post, pending: false }))],
    [pending, posts],
  );

  return { items, addPending, confirm, drop };
}
