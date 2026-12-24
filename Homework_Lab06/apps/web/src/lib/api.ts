import { z } from 'zod';
import { AuditEntrySchema, MeSchema, type AuditEntry } from '../types/moderation';
import { PostSchema, type Post } from '../types/post';
import { PetitionSchema, ReelSchema, SignedSchema, type Reel, type Signed } from '../types/pulse';
import { StreakSummarySchema, type MatchInput, type StreakSummary } from '../types/streak';

const SignResponseSchema = z.object({ uploadUrl: z.url(), fields: z.record(z.string(), z.string()) });
export type SignResponse = z.infer<typeof SignResponseSchema>;

// Deploy: web (Firebase Hosting) và API (Render) khác domain, nên gọi qua VITE_API_URL.
const BASE = import.meta.env.VITE_API_URL ?? '';
export const apiUrl = (path: string) => `${BASE}${path}`;

// Giữ status để UI phân biệt được, ví dụ 409 "đã ký rồi".
export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Luôn kiểm res.ok rồi mới parse (Challenge D, slide 28).
async function call<T>(schema: z.ZodType<T>, url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, init);
  if (!res.ok) {
    if (res.status === 401) throw new ApiError(401, 'Phiên đăng nhập không hợp lệ');
    if (res.status === 403) throw new ApiError(403, 'Bạn không có quyền làm việc này');
    if (res.status === 503) throw new ApiError(503, 'Server chưa cấu hình dịch vụ này');
    throw new ApiError(res.status, `Yêu cầu thất bại (${res.status})`);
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

export const createPost = (token: string, body: { caption: string; publicId: string; clientRequestId?: string }, signal?: AbortSignal): Promise<Post> =>
  call(PostSchema, '/api/v2/posts', { ...authJson(token, body), signal });

export const getReels = (signal?: AbortSignal): Promise<Reel[]> => call(z.array(ReelSchema), '/api/v2/reels', { signal });

export const getPetition = (signal?: AbortSignal) => call(PetitionSchema, '/api/v2/petition', { signal });

export const signReel = (token: string, reelId: string): Promise<Signed> =>
  call(SignedSchema, `/api/v2/reels/${encodeURIComponent(reelId)}/signatures`, authJson(token, {}));

const bearer = (token: string): RequestInit => ({ headers: { Authorization: `Bearer ${token}` } });

// A2: kiểm duyệt (role tra ở PostgreSQL theo Firebase uid).
export const getMyRoles = (token: string) => call(MeSchema, '/api/v2/moderation/me', bearer(token));

export const getAuditLogs = (token: string): Promise<AuditEntry[]> => call(z.array(AuditEntrySchema), '/api/v2/moderation/logs', bearer(token));

export const verifyPost = (token: string, postId: string, reason?: string) =>
  call(z.object({ log: AuditEntrySchema }), `/api/v2/moderation/posts/${encodeURIComponent(postId)}/verify`, authJson(token, { reason }));
