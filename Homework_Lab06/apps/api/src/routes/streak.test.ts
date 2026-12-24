import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app.js';
import { seedMatches } from '../streak/seed.js';

const publish = vi.fn(async () => {});
const app = createApp({
  media: null,
  publish,
  verifyToken: async (token) => {
    if (token !== 'good') throw new Error('bad token');
    return { uid: 'u1', name: 'An' };
  },
});
const auth = { Authorization: 'Bearer good' };

// DB riêng để không đụng app.test.ts khi Vitest chạy song song.
const testDb = (process.env.MONGODB_TEST_URI ?? 'mongodb://localhost:27017/lab06_homework_test?replicaSet=rs0&directConnection=true').replace(
  'lab06_homework_test',
  'lab06_homework_streak_test',
);
beforeAll(async () => {
  await mongoose.connect(testDb, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.dropDatabase();
  await seedMatches();
  await seedMatches(); // gọi lại không nhân đôi
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('GET /api/v2/streak', () => {
  it('dữ liệu seed: thua 4 trận liên tiếp, hạng 7/8, thứ 2 từ dưới lên', async () => {
    const res = await request(app).get('/api/v2/streak');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ team: 'Man Dan FC', streak: 4, standing: { position: 7, fromBottom: 2, delta: 0 } });
    expect(res.body.standing.table).toHaveLength(8);
    expect(res.body.recent).toHaveLength(5);
  });
});

describe('POST /api/v2/matches', () => {
  const win = { opponent: 'Vung Tau Waves', scoreFor: 3, scoreAgainst: 0 };

  it('không token hoặc token sai thì 401, không ghi gì', async () => {
    expect((await request(app).post('/api/v2/matches').send(win)).status).toBe(401);
    expect((await request(app).post('/api/v2/matches').set('Authorization', 'Bearer x').send(win)).status).toBe(401);
    expect(publish).not.toHaveBeenCalled();
  });

  it('body sai thì 400', async () => {
    for (const bad of [{ ...win, scoreFor: -1 }, { ...win, opponent: '' }, { ...win, scoreFor: '3' }]) {
      expect((await request(app).post('/api/v2/matches').set(auth).send(bad)).status).toBe(400);
    }
  });

  it('thắng thì cắt chuỗi, lên hạng 6 (delta +1) và đẩy Pusher streak/updated', async () => {
    const res = await request(app).post('/api/v2/matches').set(auth).send(win);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ streak: 0, standing: { position: 6, delta: 1 } });
    expect(publish).toHaveBeenCalledWith('streak', 'updated', res.body);
  });
});
