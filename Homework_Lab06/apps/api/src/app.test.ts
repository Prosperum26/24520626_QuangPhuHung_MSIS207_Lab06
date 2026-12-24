import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from './app.js';
import { FORMATS, type MediaStore, type StoredImage } from './media/mediaStore.js';
import { cloudinaryStore } from './media/mediaStore.js';
import { Post } from './models/Post.js';
import { watchPosts } from './realtime/changeStream.js';

const images = new Map<string, StoredImage>();
const media = {
  signUpload: cloudinaryStore({ cloudName: 'demo', apiKey: 'public-key', apiSecret: 'top-secret' }).signUpload,
  getImage: vi.fn(async (id: string) => images.get(id) ?? null),
  remove: vi.fn(async () => {}),
  uploadBuffer: vi.fn(async () => 'https://res.cloudinary.com/demo/avatar.png'),
} satisfies MediaStore;

const app = createApp({
  media,
  verifyToken: async (token) => {
    if (token !== 'good') throw new Error('bad token');
    return { uid: 'u1', name: 'An' };
  },
});
const auth = { Authorization: 'Bearer good' };
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const mine = 'evidence-feed/u1/abc';

// MongoDB replica set của compose.yaml (Change Streams cần replica set): docker compose up -d
const testDb = process.env.MONGODB_TEST_URI ?? 'mongodb://localhost:27017/lab06_homework_test?replicaSet=rs0&directConnection=true';
beforeAll(async () => {
  await mongoose.connect(testDb, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.dropDatabase();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('POST /api/v2/media/sign', () => {
  const body = { mimeType: 'image/png', size: 1000 };

  it('không token hoặc token sai thì 401', async () => {
    expect((await request(app).post('/api/v2/media/sign').send(body)).status).toBe(401);
    expect((await request(app).post('/api/v2/media/sign').set('Authorization', 'Bearer x').send(body)).status).toBe(401);
  });

  it('quá 5MB hoặc MIME sai thì 400', async () => {
    for (const bad of [{ ...body, size: 5 * 1024 * 1024 + 1 }, { ...body, mimeType: 'image/gif' }]) {
      expect((await request(app).post('/api/v2/media/sign').set(auth).send(bad)).status).toBe(400);
    }
  });

  it('hợp lệ thì trả chữ ký gắn với uid, không lộ API secret', async () => {
    const res = await request(app).post('/api/v2/media/sign').set(auth).send(body);
    expect(res.status).toBe(200);
    expect(res.body.fields.public_id).toMatch(/^evidence-feed\/u1\//);
    expect(res.body.fields).toMatchObject({ overwrite: 'false', allowed_formats: FORMATS.join(',') });
    expect(res.body.fields.signature).toMatch(/^[0-9a-f]{40,}$/);
    expect(JSON.stringify(res.body)).not.toContain('top-secret');
  });
});

describe('posts', () => {
  const create = (publicId: string) => request(app).post('/api/v2/posts').set(auth).send({ caption: 'Ván 3', publicId });

  it('từ chối ảnh của người khác, ảnh không tồn tại, body thiếu', async () => {
    expect((await create('evidence-feed/u2/abc')).status).toBe(400);
    expect((await create('evidence-feed/u1/khong-co')).status).toBe(400);
    expect((await request(app).post('/api/v2/posts').set(auth).send({})).status).toBe(400);
  });

  it('ảnh thật lớn hơn 5MB (client khai gian) thì 400 và xóa ảnh', async () => {
    images.set(mine, { url: 'https://res.cloudinary.com/demo/a.png', bytes: 50 * 1024 * 1024, format: 'png' });
    expect((await create(mine)).status).toBe(400);
    expect(media.remove).toHaveBeenCalledWith(mine);
  });

  it('lưu URL lấy từ kho ảnh, phát delta qua change stream, GET trả mới nhất trước', async () => {
    const publish = vi.fn(async () => {});
    const stream = watchPosts(publish);
    await new Promise((resolve) => setTimeout(resolve, 500));
    images.set(mine, { url: 'https://res.cloudinary.com/demo/a.png', bytes: 100, format: 'png' });
    const res = await create(mine);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ authorUid: 'u1', username: 'An', mediaUrl: 'https://res.cloudinary.com/demo/a.png' });
    await vi.waitFor(() => expect(publish).toHaveBeenCalledWith('posts', 'inserted', expect.objectContaining({ caption: 'Ván 3' })), { timeout: 5000 });
    await stream.close();
    const list = await request(app).get('/api/v2/posts');
    expect(list.body[0]._id).toBe(res.body._id);
  });

  it('A1: 5 request đồng thời cùng clientRequestId chỉ tạo 1 bài (1 lần 201, còn lại 200 trả cùng bài)', async () => {
    await Post.syncIndexes();
    images.set(mine, { url: 'https://res.cloudinary.com/demo/a.png', bytes: 100, format: 'png' });
    const clientRequestId = crypto.randomUUID();
    const send = () => request(app).post('/api/v2/posts').set(auth).send({ caption: 'Retry', publicId: mine, clientRequestId });
    const results = await Promise.all(Array.from({ length: 5 }, send));
    expect(results.map((r) => r.status).sort()).toEqual([200, 200, 200, 200, 201]);
    expect(new Set(results.map((r) => r.body._id)).size).toBe(1);
    expect(await Post.countDocuments({ clientRequestId })).toBe(1);
    expect((await send()).status).toBe(200); // gửi lại sau đó vẫn 200
  });

  it('A1: clientRequestId không phải UUID thì 400', async () => {
    const res = await request(app).post('/api/v2/posts').set(auth).send({ caption: 'x', publicId: mine, clientRequestId: 'abc' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/v2/media/avatar', () => {
  const send = (buffer: Buffer) =>
    request(app).post('/api/v2/media/avatar').set(auth).attach('avatar', buffer, { filename: 'a.png', contentType: 'image/png' });

  it('file giả đuôi ảnh thì 400', async () => {
    expect((await send(Buffer.from('MZ this is an exe'))).status).toBe(400);
  });

  it('quá 5MB thì 413', async () => {
    expect((await send(Buffer.concat([png, Buffer.alloc(5 * 1024 * 1024)]))).status).toBe(413);
  });

  it('PNG thật thì 201', async () => {
    expect((await send(png)).status).toBe(201);
  });
});
