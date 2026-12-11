import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { FOLDER, FORMATS, MAX_BYTES, type MediaStore } from '../media/mediaStore.js';
import { requireUser } from '../middleware/verifyFirebaseToken.js';
import { Post } from '../models/Post.js';

const CreatePostSchema = z.object({
  caption: z.string().trim().min(1).max(280),
  publicId: z.string().min(1).max(200),
});

export function postsRouter(auth: RequestHandler, media: MediaStore | null) {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await Post.find().sort({ createdAt: -1 }).limit(20).lean());
  });

  router.post('/', auth, async (req, res) => {
    const { caption, publicId } = CreatePostSchema.parse(req.body);
    if (!media) {
      res.status(503).json({ error: 'Chưa cấu hình Cloudinary' });
      return;
    }
    const { uid, name } = requireUser(req);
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
    const post = await Post.create({ authorUid: uid, username: name, caption, mediaUrl: image.url });
    res.status(201).json(post);
  });

  return router;
}
