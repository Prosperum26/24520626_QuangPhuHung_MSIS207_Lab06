import { z } from 'zod';
import { PostSchema, type Post } from '../types/post';
import { StreakSummarySchema, type MatchInput, type StreakSummary } from '../types/streak';

const SignResponseSchema = z.object({ uploadUrl: z.url(), fields: z.record(z.string(), z.string()) });
export type SignResponse = z.infer<typeof SignResponseSchema>;

// Deploy: web (Firebase Hosting) và API (Render) khác domain, nên gọi qua VITE_API_URL.
const BASE = import.meta.env.VITE_API_URL ?? '';

// Luôn kiểm res.ok rồi mới parse (Challenge D, slide 28).
async function call<T>(schema: z.ZodType<T>, url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, init);
  if (!res.ok) {
    if (res.status === 401) throw new Error('Phiên đăng nhập không hợp lệ');
    if (res.status === 503) throw new Error('Server chưa cấu hình kho ảnh');
    throw new Error(`Yêu cầu thất bại (${res.status})`);
  }
  return schema.parse(await res.json());
}

const authJson = (token: string, body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify(body),
});

export const getPosts = (signal?: AbortSignal): Promise<Post[]> => call(z.array(PostSchema), '/api/v2/posts', { signal });

export const signUpload = (token: string, file: File) =>
  call(SignResponseSchema, '/api/v2/media/sign', authJson(token, { mimeType: file.type, size: file.size }));

export const getStreak = (signal?: AbortSignal): Promise<StreakSummary> => call(StreakSummarySchema, '/api/v2/streak', { signal });

export const postMatch = (token: string, body: MatchInput): Promise<StreakSummary> =>
  call(StreakSummarySchema, '/api/v2/matches', authJson(token, body));

export const createPost = (token: string, body: { caption: string; publicId: string }): Promise<Post> =>
  call(PostSchema, '/api/v2/posts', authJson(token, body));
