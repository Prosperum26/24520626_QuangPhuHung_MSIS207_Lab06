import { CredentialsSchema, PostSchema, StorySchema } from './post';

const post = {
  _id: 'p1',
  authorUid: 'u1',
  username: 'An',
  caption: 'Handcam ván 3',
  mediaUrl: 'https://res.cloudinary.com/demo/a.jpg',
  createdAt: '2026-12-01T10:00:00.000Z',
};

describe('schema', () => {
  it('nhận post hợp lệ', () => {
    expect(PostSchema.parse(post)).toEqual(post);
  });

  it('từ chối post thiếu caption, URL sai hoặc ngày sai', () => {
    expect(PostSchema.safeParse({ ...post, caption: undefined }).success).toBe(false);
    expect(PostSchema.safeParse({ ...post, mediaUrl: 'khong-phai-url' }).success).toBe(false);
    expect(PostSchema.safeParse({ ...post, createdAt: 'hôm qua' }).success).toBe(false);
  });

  it('story cần tiêu đề', () => {
    expect(StorySchema.safeParse({ _id: 's1', username: 'An', title: '', createdAt: post.createdAt }).success).toBe(false);
  });

  it('credential cần email đúng và mật khẩu từ 6 ký tự', () => {
    expect(CredentialsSchema.safeParse({ email: 'a@b.co', password: '123456' }).success).toBe(true);
    expect(CredentialsSchema.safeParse({ email: 'a', password: '123456' }).success).toBe(false);
    expect(CredentialsSchema.safeParse({ email: 'a@b.co', password: '123' }).success).toBe(false);
  });
});
