import { z } from 'zod';

// Slide 23: Zod ở biên runtime, type suy ra từ schema.
export const PostSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  username: z.string().min(1),
  caption: z.string().min(1),
  mediaUrl: z.url(),
  createdAt: z.iso.datetime(),
  // A1: id client sinh để chống gửi trùng.
  clientRequestId: z.string().optional(),
  // A2: moderator đã xác minh (uid).
  verifiedBy: z.string().optional(),
});

export const StorySchema = z.object({
  _id: z.string().min(1),
  username: z.string().min(1),
  title: z.string().min(1),
  createdAt: z.iso.datetime(),
});

export const CredentialsSchema = z.object({
  email: z.email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự').max(128, 'Mật khẩu tối đa 128 ký tự'),
});

export type Post = z.infer<typeof PostSchema>;
export type Story = z.infer<typeof StorySchema>;

export interface PostProps {
  post: Post;
}

export interface StoryProps {
  story: Story;
}
