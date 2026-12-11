import type { Post, Story } from '../types/post';

// Dữ liệu mẫu cho Sprint 1; API thật làm ở Ex 1.
const image = (name: string) => new URL(`/sample/${name}.svg`, window.location.origin).href;

export const samplePosts: Post[] = [
  {
    _id: 'sample-1',
    authorUid: 'u-an',
    username: 'An',
    caption: 'Handcam ván 3: tay không rời chuột khi ghìm tâm.',
    mediaUrl: image('handcam'),
    createdAt: '2026-12-01T09:30:00.000Z',
  },
  {
    _id: 'sample-2',
    authorUid: 'u-binh',
    username: 'Bình',
    caption: 'Biểu đồ độ giật của Himass qua 20 loạt đạn.',
    mediaUrl: image('recoil'),
    createdAt: '2026-11-30T14:00:00.000Z',
  },
];

export const sampleStories: Story[] = [
  { _id: 'story-1', username: 'Himass', title: 'Công bố handcam', createdAt: '2026-12-01T08:00:00.000Z' },
  { _id: 'story-2', username: 'TanVuu', title: 'Gửi log trận đấu', createdAt: '2026-11-30T20:00:00.000Z' },
  { _id: 'story-3', username: 'Mod', title: 'Bắt đầu đối chiếu', createdAt: '2026-11-29T10:00:00.000Z' },
];
