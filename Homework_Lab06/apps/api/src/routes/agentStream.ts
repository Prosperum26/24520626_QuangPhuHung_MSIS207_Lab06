import { Router } from 'express';
import { z } from 'zod';

// A4 (slide 39): giả lập AI trả lời theo kiểu stream token (không gọi model thật, ghi rõ trong report).
// Mỗi token là một chunk riêng, cách nhau vài ms, giống tốc độ token của LLM khi stream.
const QuerySchema = z.object({ tokens: z.coerce.number().int().min(1).max(5000).default(1500) });

const WORDS = ['Handcam', 'cho', 'thấy', 'tâm', 'kéo', 'tay', 'đều,', 'độ', 'giật', 'nằm', 'trong', 'ngưỡng', 'bình', 'thường;', 'đề', 'nghị', 'xem', 'lại', 'án.'];
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function agentStreamRouter() {
  const router = Router();

  router.get('/agent/stream', async (req, res) => {
    const { tokens } = QuerySchema.parse(req.query);
    res.set({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    let closed = false;
    req.on('close', () => {
      closed = true;
    });
    for (let i = 0; i < tokens && !closed; i += 1) {
      res.write(`${WORDS[i % WORDS.length]} `);
      if (i % 5 === 4) await sleep(2);
    }
    res.end();
  });

  return router;
}
