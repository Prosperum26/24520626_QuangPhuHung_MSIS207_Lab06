import request from 'supertest';
import { createApp } from '../app.js';
import { sniffImage } from './magicBytes.js';

const app = createApp({ media: null, verifyToken: async () => ({ uid: 'u', name: 'u' }), origins: ['https://msis207-lab06.web.app'] });

describe('A4: header bảo mật', () => {
  it('CSP chặn hết, HSTS preload, nosniff, không lộ X-Powered-By', async () => {
    const res = await request(app).get('/api/v2/health');
    expect(res.headers['content-security-policy']).toContain("default-src 'none'");
    expect(res.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(res.headers['strict-transport-security']).toBe('max-age=31536000; includeSubDomains; preload');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('header có cả trên response lỗi 401', async () => {
    const res = await request(app).post('/api/v2/matches').send({});
    expect(res.status).toBe(401);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('CORS allowlist vẫn chạy sau helmet', async () => {
    const ok = await request(app).get('/api/v2/health').set('Origin', 'https://msis207-lab06.web.app');
    const evil = await request(app).get('/api/v2/health').set('Origin', 'https://evil.example');
    expect(ok.headers['access-control-allow-origin']).toBe('https://msis207-lab06.web.app');
    expect(evil.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('A4: magic bytes, không tin đuôi file hay mimetype', () => {
  it.each([
    ['JPEG FF D8 FF', [0xff, 0xd8, 0xff, 0xe0], 'image/jpeg'],
    ['PNG 89 50 4E 47', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'image/png'],
    ['GIF đổi đuôi .png', [0x47, 0x49, 0x46, 0x38], null],
    ['EXE (MZ) đổi đuôi .jpg', [0x4d, 0x5a, 0x90, 0x00], null],
    ['SVG/HTML', [...Buffer.from('<svg onload=alert(1)>')], null],
  ])('%s → %s', (_name, bytes, expected) => {
    expect(sniffImage(Buffer.from(bytes))).toBe(expected);
  });
});

describe('A4: luồng token giả lập', () => {
  it('trả đúng số token dạng text/plain', async () => {
    const res = await request(app).get('/api/v2/agent/stream?tokens=40');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/plain');
    expect(res.text.trim().split(' ')).toHaveLength(40);
  });

  it('tokens ngoài khoảng 1–5000 thì 400', async () => {
    expect((await request(app).get('/api/v2/agent/stream?tokens=99999')).status).toBe(400);
  });
});
