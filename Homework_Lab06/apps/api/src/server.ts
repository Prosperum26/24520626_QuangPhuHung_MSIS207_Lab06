import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import mongoose from 'mongoose';
import Pusher from 'pusher';
import { createApp } from './app.js';
import { EnvSchema } from './env.js';
import { cloudinaryStore } from './media/mediaStore.js';
import type { VerifyToken } from './middleware/verifyFirebaseToken.js';
import { watchPosts, type Publish } from './realtime/changeStream.js';
import { createPrisma, prismaRbacStore } from './rbac/store.js';
import { seedReels } from './pulse/seed.js';
import { seedMatches } from './streak/seed.js';

const env = EnvSchema.parse(process.env);
await mongoose.connect(env.MONGODB_URI);
await seedMatches();
await seedReels();

// Xác minh ID token chỉ cần projectId, không cần service account.
const firebaseAuth = env.FIREBASE_PROJECT_ID ? getAuth(initializeApp({ projectId: env.FIREBASE_PROJECT_ID })) : null;
const verifyToken: VerifyToken = async (token) => {
  if (!firebaseAuth) throw new Error('Chưa cấu hình Firebase');
  const decoded = await firebaseAuth.verifyIdToken(token);
  return { uid: decoded.uid, name: decoded.name ?? decoded.email?.split('@')[0] ?? 'user' };
};

const media =
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
    ? cloudinaryStore({ cloudName: env.CLOUDINARY_CLOUD_NAME, apiKey: env.CLOUDINARY_API_KEY, apiSecret: env.CLOUDINARY_API_SECRET })
    : null;

let publish: Publish | null = null;
if (env.PUSHER_APP_ID && env.PUSHER_KEY && env.PUSHER_SECRET && env.PUSHER_CLUSTER) {
  const pusher = new Pusher({ appId: env.PUSHER_APP_ID, key: env.PUSHER_KEY, secret: env.PUSHER_SECRET, cluster: env.PUSHER_CLUSTER, useTLS: true });
  publish = (channel, event, data) => pusher.trigger(channel, event, data);
  watchPosts(publish);
}

// A2: PostgreSQL tùy chọn (docker compose --profile bonus); không có thì /moderation trả 503.
const rbac = env.DATABASE_URL ? prismaRbacStore(createPrisma(env.DATABASE_URL)) : null;

const app = createApp({ verifyToken, media, origins: env.CLIENT_ORIGIN, publish, rbac });
app.set('trust proxy', env.TRUST_PROXY);
app.listen(env.PORT, () => {
  console.log(`api listening on http://localhost:${env.PORT} (cloudinary: ${media ? 'on' : 'off'}, postgres: ${rbac ? 'on' : 'off'})`);
});
