import request from 'supertest';
import { createApp } from './app.js';

describe('GET /api/v2/health', () => {
  it('trả 200 và status ok', async () => {
    const res = await request(createApp()).get('/api/v2/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
