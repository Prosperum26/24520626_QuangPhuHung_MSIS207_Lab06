import { z } from 'zod';

// Nhóm Cloudinary / Pusher / Firebase để trống được: API vẫn chạy, route tương ứng báo chưa cấu hình.
const optional = z.preprocess((v) => (v === '' ? undefined : v), z.string().optional());

// Dạng Cloudinary Console cho sẵn: cloudinary://<api_key>:<api_secret>@<cloud_name>
const cloudinaryUrl = z.preprocess(
  (v) => (v === '' ? undefined : v),
  z
    .string()
    .regex(/^cloudinary:\/\/[^:@/]+:[^:@/]+@[^:@/?]+$/, 'CLOUDINARY_URL phải có dạng cloudinary://<key>:<secret>@<cloud>')
    .optional(),
);

const Fields = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  MONGODB_URI: z.string().min(1, 'Thiếu MONGODB_URI'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173').transform((v) => v.split(',').map((o) => o.trim()).filter(Boolean)),
  // Số proxy đứng trước API (Render: 1) để req.ip đúng.
  TRUST_PROXY: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(0).default(0)),
  FIREBASE_PROJECT_ID: optional,
  // A2: không có thì các route /moderation trả 503, phần còn lại vẫn chạy.
  DATABASE_URL: optional,
  CLOUDINARY_URL: cloudinaryUrl,
  CLOUDINARY_CLOUD_NAME: optional,
  CLOUDINARY_API_KEY: optional,
  CLOUDINARY_API_SECRET: optional,
  PUSHER_APP_ID: optional,
  PUSHER_KEY: optional,
  PUSHER_SECRET: optional,
  PUSHER_CLUSTER: optional,
});

export const EnvSchema = Fields.transform((env) => {
  const [, key, secret, cloud] = env.CLOUDINARY_URL?.match(/\/\/([^:]+):([^@]+)@(.+)$/) ?? [];
  return {
    ...env,
    CLOUDINARY_CLOUD_NAME: env.CLOUDINARY_CLOUD_NAME ?? cloud,
    CLOUDINARY_API_KEY: env.CLOUDINARY_API_KEY ?? key,
    CLOUDINARY_API_SECRET: env.CLOUDINARY_API_SECRET ?? secret,
  };
});

export type Env = z.infer<typeof EnvSchema>;
