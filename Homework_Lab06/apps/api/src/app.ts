import express, { type ErrorRequestHandler } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import type { MediaStore } from './media/mediaStore.js';
import { securityHeaders } from './middleware/security.js';
import { verifyFirebaseToken, type VerifyToken } from './middleware/verifyFirebaseToken.js';
import { agentStreamRouter } from './routes/agentStream.js';
import { mediaRouter } from './routes/media.js';
import { moderationRouter } from './routes/moderation.js';
import type { RbacStore } from './rbac/store.js';
import { postsRouter } from './routes/posts.js';
import { reelsRouter } from './routes/reels.js';
import { streakRouter } from './routes/streak.js';
import type { Publish } from './realtime/changeStream.js';

export interface Deps {
  verifyToken: VerifyToken;
  media: MediaStore | null;
  origins?: string[];
  publish?: Publish | null;
  rbac?: RbacStore | null;
}

// Express 5 tự chuyển promise bị reject sang error middleware, route không cần try/catch (slide 11).
export function createApp({ verifyToken, media, origins = [], publish = null, rbac = null }: Deps) {
  const app = express();
  app.use(securityHeaders);
  // Web và API deploy khác domain: chỉ origin trong CLIENT_ORIGIN được gọi API từ trình duyệt.
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && origins.includes(origin)) {
      res.set({
        'Access-Control-Allow-Origin': origin,
        // sentry-trace/baggage: Sentry gắn vào request tới API (tracePropagationTargets), thiếu thì preflight bị chặn.
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, sentry-trace, baggage',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE',
        Vary: 'Origin',
      });
    }
    if (req.method === 'OPTIONS') res.sendStatus(204);
    else next();
  });
  app.use(express.json({ limit: '100kb' }));
  const auth = verifyFirebaseToken(verifyToken);

  app.get('/api/v2/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  if (media) app.use('/api/v2/media', mediaRouter(auth, media));
  else app.use('/api/v2/media', (_req, res) => void res.status(503).json({ error: 'Chưa cấu hình Cloudinary' }));
  app.use('/api/v2/posts', postsRouter(auth, media));
  app.use('/api/v2', streakRouter(auth, publish));
  app.use('/api/v2', reelsRouter(auth, publish));
  app.use('/api/v2', agentStreamRouter());
  if (rbac) app.use('/api/v2/moderation', moderationRouter(auth, rbac));
  else app.use('/api/v2/moderation', (_req, res) => void res.status(503).json({ error: 'Chưa cấu hình PostgreSQL (DATABASE_URL)' }));

  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ZodError) {
      res.status(400).json({ error: 'Bad Request', issues: err.issues });
    } else if (err instanceof multer.MulterError) {
      res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ error: err.message });
    } else if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'JSON không hợp lệ' });
    } else {
      console.error(err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };
  app.use(errorHandler);

  return app;
}
