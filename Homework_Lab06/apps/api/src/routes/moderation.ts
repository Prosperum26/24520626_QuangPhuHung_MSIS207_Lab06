import { Router, type RequestHandler } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireUser } from '../middleware/verifyFirebaseToken.js';
import { Post } from '../models/Post.js';
import { requireRole } from '../rbac/requireRole.js';
import type { RbacStore } from '../rbac/store.js';

const VerifyBody = z.object({ reason: z.string().trim().max(200).optional() });

// A2 (slide 37): bài đăng ở MongoDB, quyền và nhật ký kiểm duyệt ở PostgreSQL.
// Cố ý chỉ có GET và POST: log không có route PATCH/PUT/DELETE (append-only).
export function moderationRouter(auth: RequestHandler, store: RbacStore) {
  const router = Router();
  const moderator = requireRole('moderator', store);

  // Web dùng để biết có hiện trang kiểm duyệt hay không.
  router.get('/me', auth, async (req, res) => {
    res.json({ roles: await store.rolesOf(requireUser(req).uid) });
  });

  router.get('/logs', auth, moderator, async (req, res) => {
    const limit = z.coerce.number().int().min(1).max(100).catch(50).parse(req.query.limit);
    res.json(await store.listLogs(limit));
  });

  router.post('/posts/:id/verify', auth, moderator, async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ error: 'post id không hợp lệ' });
      return;
    }
    const { reason } = VerifyBody.parse(req.body ?? {});
    const actorUid = requireUser(req).uid;
    const post = await Post.findByIdAndUpdate(id, { verifiedBy: actorUid, verifiedAt: new Date() }, { new: true }).lean();
    if (!post) {
      res.status(404).json({ error: 'Không có bài này' });
      return;
    }
    const log = await store.appendLog({ actorUid, action: 'verify_post', targetId: id, reason });
    res.status(201).json({ post, log });
  });

  return router;
}
