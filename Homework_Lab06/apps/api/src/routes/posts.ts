import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { FOLDER, FORMATS, MAX_BYTES, type MediaStore } from '../media/mediaStore.js';
import { requireUser } from '../middleware/verifyFirebaseToken.js';
import { Post } from '../models/Post.js';

const CreatePostSchema = z.object({
  caption: z.string().trim().min(1).max(280),
  publicId: z.string().min(1).max(200),
  clientRequestId: z.uuid().optional(),
});

const isDuplicate = (err: unknown) => typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;

export function postsRouter(auth: RequestHandler, media: MediaStore | null) {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await Post.find().sort({ createdAt: -1 }).limit(20).lean());
  });

  router.post('/', auth, async (req, res) => {
    const { caption, publicId, clientRequestId } = CreatePostSchema.parse(req.body);
    if (!media) {
      res.status(503).json({ error: 'Chưa cấu hình Cloudinary' });
      return;
    }
    const { uid, name } = requireUser(req);
    // A1: gửi lại cùng clientRequestId (retry, hàng đợi offline) thì trả bài đã lưu, 200 thay vì 201.
    const existing = clientRequestId ? await Post.findOne({ authorUid: uid, clientRequestId }).lean() : null;
    if (existing) {
      res.status(200).json(existing);
      return;
    }
    if (!publicId.startsWith(`${FOLDER}/${uid}/`)) {
      res.status(400).json({ error: 'Ảnh không thuộc về người đăng' });
      return;
    }
    // Chữ ký upload không giới hạn dung lượng: hỏi lại Cloudinary rồi mới lưu, không nhận URL từ client.
    const image = await media.getImage(publicId);
    if (!image) {
      res.status(400).json({ error: 'Không tìm thấy ảnh' });
      return;
    }
    if (image.bytes > MAX_BYTES || !FORMATS.includes(image.format)) {
      await media.remove(publicId);
      res.status(400).json({ error: 'Ảnh quá 5MB hoặc sai định dạng' });
      return;
    }
    try {
      const post = await Post.create({ authorUid: uid, username: name, caption, mediaUrl: image.url, clientRequestId });
      res.status(201).json(post);
    } catch (err) {
      // Hai request cùng id tới đồng thời: unique index chặn bản thứ hai, trả bản đã lưu.
      if (!clientRequestId || !isDuplicate(err)) throw err;
      res.status(200).json(await Post.findOne({ authorUid: uid, clientRequestId }).lean());
    }
  });

  return router;
}
