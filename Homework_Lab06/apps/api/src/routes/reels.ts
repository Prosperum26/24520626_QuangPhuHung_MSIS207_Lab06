import { Router, type RequestHandler } from 'express';
import mongoose from 'mongoose';
import { requireUser } from '../middleware/verifyFirebaseToken.js';
import { AppealSignature, Reel, voterHashFor } from '../models/Reel.js';
import type { Publish } from '../realtime/changeStream.js';

const isDuplicate = (err: unknown) => typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;

async function petitionTotal() {
  const [row] = await Reel.aggregate<{ total: number }>([{ $group: { _id: null, total: { $sum: '$signatures' } } }]);
  return row?.total ?? 0;
}

export function reelsRouter(auth: RequestHandler, publish: Publish | null) {
  const router = Router();

  router.get('/reels', async (_req, res) => {
    res.json(await Reel.find().sort({ recordedAt: -1 }).lean());
  });

  // Hub capstone đọc tổng chữ ký.
  router.get('/petition', async (_req, res) => {
    res.json({ total: await petitionTotal() });
  });

  // Ký idempotent (slide 40, Lab05 HW1): insert chữ ký (unique) rồi mới $inc, trùng thì 409 và không tăng.
  router.post('/reels/:id/signatures', auth, async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ error: 'reel id không hợp lệ' });
      return;
    }
    if (!(await Reel.exists({ _id: id }))) {
      res.status(404).json({ error: 'Không có reel này' });
      return;
    }
    try {
      await AppealSignature.create({ reelId: id, voterHash: voterHashFor(requireUser(req).uid) });
    } catch (err) {
      if (!isDuplicate(err)) throw err;
      res.status(409).json({ error: 'Bạn đã ký clip này rồi' });
      return;
    }
    const updated = await Reel.findByIdAndUpdate(id, { $inc: { signatures: 1 } }, { new: true }).lean();
    const body = { reelId: id, signatures: updated?.signatures ?? 0, total: await petitionTotal() };
    publish?.('petition', 'signed', body).catch((err: Error) => console.error('pusher:', err.message));
    res.status(201).json(body);
  });

  return router;
}
