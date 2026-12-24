import type { Post } from '../../types/post';

export const anPost: Post = {
  _id: 'p1',
  authorUid: 'u-an',
  username: 'An',
  caption: 'Handcam ván 3: tay không rời chuột.',
  mediaUrl: 'https://res.cloudinary.com/demo/a.png',
  createdAt: '2026-12-01T09:30:00.000Z',
};

export const posts: Post[] = [
  anPost,
  {
    _id: 'p2',
    authorUid: 'u-binh',
    username: 'Bình',
    caption: 'Biểu đồ độ giật qua 20 loạt đạn.',
    mediaUrl: 'https://res.cloudinary.com/demo/b.png',
    createdAt: '2026-11-30T14:00:00.000Z',
  },
];
