import { Post } from '../models/Post.js';

export type Publish = (channel: string, event: string, data: unknown) => Promise<unknown>;

// Slide 8, 23: server đẩy đúng bài mới (delta) lên channel `posts`, event `inserted`.
export function watchPosts(publish: Publish) {
  const stream = Post.watch([{ $match: { operationType: 'insert' } }]);
  stream.on('change', (change: { fullDocument: unknown }) => {
    publish('posts', 'inserted', change.fullDocument).catch((err) => console.error('pusher:', err.message));
  });
  stream.on('error', (err: Error) => console.error('change stream:', err.message));
  return stream;
}
