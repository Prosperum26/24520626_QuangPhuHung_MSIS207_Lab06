import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { requireUser } from '../middleware/verifyFirebaseToken.js';
import { Match } from '../models/Match.js';
import type { Publish } from '../realtime/changeStream.js';
import { summarize } from '../streak/compute.js';
import { OTHER_TEAMS } from '../streak/seed.js';

const CreateMatchSchema = z.object({
  opponent: z.string().trim().min(1).max(60),
  scoreFor: z.number().int().min(0).max(30),
  scoreAgainst: z.number().int().min(0).max(30),
  playedAt: z.iso.datetime().optional(),
});

async function currentSummary() {
  const matches = await Match.find().select('opponent scoreFor scoreAgainst playedAt').lean();
  return summarize(OTHER_TEAMS, matches);
}

export function streakRouter(auth: RequestHandler, publish: Publish | null) {
  const router = Router();

  router.get('/streak', async (_req, res) => {
    res.json(await currentSummary());
  });

  // Nhập kết quả trận cần đăng nhập; xong thì đẩy bản tóm tắt mới lên channel `streak`, event `updated`.
  router.post('/matches', auth, async (req, res) => {
    const body = CreateMatchSchema.parse(req.body);
    const { uid } = requireUser(req);
    await Match.create({ ...body, playedAt: body.playedAt ? new Date(body.playedAt) : new Date(), createdBy: uid });
    const summary = await currentSummary();
    publish?.('streak', 'updated', summary).catch((err: Error) => console.error('pusher:', err.message));
    res.status(201).json(summary);
  });

  return router;
}
