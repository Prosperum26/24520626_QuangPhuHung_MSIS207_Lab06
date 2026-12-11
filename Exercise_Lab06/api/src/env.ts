import { z } from 'zod';

// Nhóm Cloudinary / Pusher / Firebase để trống được: API vẫn chạy, route tương ứng báo chưa cấu hình.
const optional = z.preprocess((v) => (v === '' ? undefined : v), z.string().optional());

export const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  MONGODB_URI: z.string().min(1, 'Thiếu MONGODB_URI'),
  FIREBASE_PROJECT_ID: optional,
  CLOUDINARY_CLOUD_NAME: optional,
  CLOUDINARY_API_KEY: optional,
  CLOUDINARY_API_SECRET: optional,
  PUSHER_APP_ID: optional,
  PUSHER_KEY: optional,
  PUSHER_SECRET: optional,
  PUSHER_CLUSTER: optional,
});

export type Env = z.infer<typeof EnvSchema>;
