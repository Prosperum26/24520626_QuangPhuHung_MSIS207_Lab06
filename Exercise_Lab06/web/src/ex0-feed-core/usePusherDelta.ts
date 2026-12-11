import Pusher from 'pusher-js';
import { useCallback, useEffect, useState } from 'react';
import { PostSchema, type Post } from '../types/post';

// Slide 23: chỉ chèn thêm bài mới (delta), không tải lại cả feed.
export function usePusherDelta(initialPosts: Post[]) {
  const [posts, setPosts] = useState(initialPosts);

  const addPost = useCallback((doc: Post) => {
    setPosts((prev) => (prev.some((p) => p._id === doc._id) ? prev : [doc, ...prev]));
  }, []);

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    if (!key) return undefined;
    const pusher = new Pusher(key, { cluster: import.meta.env.VITE_PUSHER_CLUSTER ?? 'ap1' });
    const channel = pusher.subscribe('posts');
    channel.bind('inserted', (raw: unknown) => {
      const parsed = PostSchema.safeParse(raw);
      if (!parsed.success) return;
      addPost(parsed.data);
    });
    return () => {
      channel.unbind_all();
      pusher.unsubscribe('posts');
      pusher.disconnect();
    };
  }, [addPost]);

  return { posts, addPost };
}
