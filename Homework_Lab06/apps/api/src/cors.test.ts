import request from 'supertest';
import { createApp } from './app.js';

// Web (Firebase Hosting) và API (Render) khác domain nên API phải trả CORS cho đúng origin đã cấu hình.
const app = createApp({ media: null, verifyToken: async () => ({ uid: 'u', name: 'u' }), origins: ['https://lab06.web.app'] });

describe('CORS theo CLIENT_ORIGIN', () => {
  it('origin trong danh sách được trả header', async () => {
    const res = await request(app).get('/api/v2/health').set('Origin', 'https://lab06.web.app');
    expect(res.headers['access-control-allow-origin']).toBe('https://lab06.web.app');
  });

  it('origin lạ không có header', async () => {
    const res = await request(app).get('/api/v2/health').set('Origin', 'https://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('preflight trả 204 kèm header Authorization', async () => {
    const res = await request(app).options('/api/v2/posts').set('Origin', 'https://lab06.web.app');
    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-headers']).toContain('Authorization');
  });

  it('preflight cho phép header tracing của Sentry', async () => {
    const res = await request(app).options('/api/v2/posts').set('Origin', 'https://lab06.web.app');
    expect(res.headers['access-control-allow-headers']).toMatch(/sentry-trace, baggage/);
  });
});
