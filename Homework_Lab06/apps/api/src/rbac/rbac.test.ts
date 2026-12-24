import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app.js';
import { Post } from '../models/Post.js';
import type { AuditEntry, RbacStore } from './store.js';

// Store giả trong bộ nhớ: test route và middleware, phần SQL thật ở pg.test.ts.
const logs: AuditEntry[] = [];
const roles: Record<string, string[]> = { mod: ['moderator'], user: [] };
const store: RbacStore = {
  rolesOf: async (uid) => roles[uid] ?? [],
  appendLog: async (entry) => {
    const log = { id: String(logs.length + 1), reason: null, ...entry, actionTimestamp: new Date().toISOString() };
    logs.unshift(log);
    return log;
  },
  listLogs: async (limit) => logs.slice(0, limit),
};

const app = createApp({
  media: null,
  rbac: store,
  verifyToken: async (token) => {
    if (!(token in roles)) throw new Error('bad token');
    return { uid: token, name: token };
  },
});
const as = (uid: string) => ({ Authorization: `Bearer ${uid}` });

const testDb = process.env.MONGODB_TEST_URI_RBAC ?? 'mongodb://localhost:27017/lab06_homework_test_rbac?replicaSet=rs0&directConnection=true';
beforeAll(async () => {
  await mongoose.connect(testDb, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.dropDatabase();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('A2: RBAC + moderation audit log', () => {
  it('không token → 401, không phải moderator → 403', async () => {
    expect((await request(app).get('/api/v2/moderation/logs')).status).toBe(401);
    const res = await request(app).get('/api/v2/moderation/logs').set(as('user'));
    expect(res.status).toBe(403);
    expect((await request(app).get('/api/v2/moderation/me').set(as('user'))).body).toEqual({ roles: [] });
  });

  it('moderator verify post: Mongo đánh dấu bài, Postgres ghi 1 dòng log', async () => {
    const post = await Post.create({ authorUid: 'a', username: 'An', caption: 'Bằng chứng', mediaUrl: 'https://res.cloudinary.com/demo/x.png' });
    const res = await request(app).post(`/api/v2/moderation/posts/${post.id}/verify`).set(as('mod')).send({ reason: 'đã đối chiếu' });
    expect(res.status).toBe(201);
    expect(res.body.post.verifiedBy).toBe('mod');
    expect(res.body.log).toMatchObject({ actorUid: 'mod', action: 'verify_post', targetId: post.id, reason: 'đã đối chiếu' });
    const list = await request(app).get('/api/v2/moderation/logs').set(as('mod'));
    expect(list.body).toHaveLength(1);
  });

  it('user thường không verify được, id sai 400, bài không có 404', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    expect((await request(app).post(`/api/v2/moderation/posts/${id}/verify`).set(as('user'))).status).toBe(403);
    expect((await request(app).post('/api/v2/moderation/posts/abc/verify').set(as('mod'))).status).toBe(400);
    expect((await request(app).post(`/api/v2/moderation/posts/${id}/verify`).set(as('mod'))).status).toBe(404);
  });

  it('append-only: không có route sửa hay xóa log', async () => {
    for (const method of ['put', 'patch', 'delete'] as const) {
      const res = await request(app)[method]('/api/v2/moderation/logs/1').set(as('mod'));
      expect(res.status).toBe(404);
    }
    expect(logs).toHaveLength(1);
  });

  it('không có DATABASE_URL thì /moderation trả 503', async () => {
    const noDb = createApp({ media: null, verifyToken: async () => ({ uid: 'mod', name: 'm' }) });
    expect((await request(noDb).get('/api/v2/moderation/logs')).status).toBe(503);
  });
});
