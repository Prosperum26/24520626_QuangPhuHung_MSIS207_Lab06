import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app.js';
import { Reel } from '../models/Reel.js';
import { seedReels } from '../pulse/seed.js';

const publish = vi.fn(async () => {});
// Token "uid-<x>" → user <x>, để giả nhiều người ký đồng thời.
const app = createApp({
  media: null,
  publish,
  verifyToken: async (token) => {
    if (!token.startsWith('uid-')) throw new Error('bad token');
    return { uid: token.slice(4), name: token };
  },
});
const sign = (id: string, uid: string) => request(app).post(`/api/v2/reels/${id}/signatures`).set('Authorization', `Bearer uid-${uid}`);

const testDb = (process.env.MONGODB_TEST_URI ?? 'mongodb://localhost:27017/lab06_homework_test?replicaSet=rs0&directConnection=true').replace(
  'lab06_homework_test',
  'lab06_homework_reels_test',
);
let reelId = '';
beforeAll(async () => {
  await mongoose.connect(testDb, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.dropDatabase();
  await Reel.syncIndexes();
  await mongoose.model('AppealSignature').syncIndexes();
  await seedReels();
  await seedReels(); // gọi lại không nhân đôi
  const first = await Reel.findOne().sort({ recordedAt: -1 }).lean();
  reelId = String(first?._id);
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('reels + petition', () => {
  it('GET /reels trả 4 clip mới nhất trước; GET /petition tổng 0', async () => {
    const res = await request(app).get('/api/v2/reels');
    expect(res.body).toHaveLength(4);
    expect(res.body[0]).toMatchObject({ videoUrl: '/reels/clip-4.mp4', signatures: 0 });
    expect((await request(app).get('/api/v2/petition')).body).toEqual({ total: 0 });
  });

  it('không token thì 401; id sai thì 400; reel không có thì 404', async () => {
    expect((await request(app).post(`/api/v2/reels/${reelId}/signatures`)).status).toBe(401);
    expect((await sign('abc', 'a')).status).toBe(400);
    expect((await sign(new mongoose.Types.ObjectId().toString(), 'a')).status).toBe(404);
  });

  it('stress: 50 người ký đồng thời thì đúng 50; một người bấm 20 lần đồng thời chỉ tính 1', async () => {
    const many = await Promise.all(Array.from({ length: 50 }, (_, i) => sign(reelId, `fan-${i}`)));
    expect(many.every((res) => res.status === 201)).toBe(true);
    const same = await Promise.all(Array.from({ length: 20 }, () => sign(reelId, 'spammer')));
    expect(same.filter((res) => res.status === 201)).toHaveLength(1);
    expect(same.filter((res) => res.status === 409)).toHaveLength(19);
    expect((await Reel.findById(reelId).lean())?.signatures).toBe(51);
    expect((await request(app).get('/api/v2/petition')).body).toEqual({ total: 51 });
  });

  it('ký thành công thì đẩy Pusher petition/signed với số từ server', async () => {
    publish.mockClear();
    const res = await sign(reelId, 'late-fan');
    expect(res.body).toEqual({ reelId, signatures: 52, total: 52 });
    expect(publish).toHaveBeenCalledWith('petition', 'signed', res.body);
  });
});
