import { randomUUID } from 'node:crypto';
import { Router, type RequestHandler } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { sniffImage } from '../middleware/magicBytes.js';
import { requireUser } from '../middleware/verifyFirebaseToken.js';
import { FOLDER, MAX_BYTES, type MediaStore } from '../media/mediaStore.js';

const SignRequestSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  size: z.number().int().positive().max(MAX_BYTES),
});

// Đường proxy qua RAM chỉ cho avatar nhỏ (Challenge A, slide 28).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter: (_req, file, done) => done(null, /^image\/(jpeg|png|webp)$/.test(file.mimetype)),
});

export function mediaRouter(auth: RequestHandler, media: MediaStore) {
  const router = Router();

  router.post('/sign', auth, (req, res) => {
    SignRequestSchema.parse(req.body);
    res.json(media.signUpload(`${FOLDER}/${requireUser(req).uid}/${randomUUID()}`));
  });

  router.post('/avatar', auth, upload.single('avatar'), async (req, res) => {
    if (!req.file || !sniffImage(req.file.buffer)) {
      res.status(400).json({ error: 'File không phải ảnh JPG, PNG hoặc WebP' });
      return;
    }
    const url = await media.uploadBuffer(`${FOLDER}/${requireUser(req).uid}/avatar-${randomUUID()}`, req.file.buffer);
    res.status(201).json({ url });
  });

  return router;
}
