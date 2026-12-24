// H3-07 / A4-03 (chạy tay): Lighthouse cho các trang chính, dùng Chromium của Playwright (không cần cài Chrome).
// Chạy với `node --env-file=../../.env lighthouse.mjs` để che được key Pusher. Cần api ở :3001 và bản build web (vite preview) ở baseUrl. Dùng: node tests/e2e/lighthouse.mjs [baseUrl]
/* global process, console */
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:5173';
const ROUTES = ['/', '/feed', '/streak', '/pulse/reels', '/agent-console'];
const CATEGORIES = ['accessibility', 'best-practices', 'performance', 'seo'];
const out = '../../evidence/a4/lighthouse';
// Báo cáo HTML chép cả bundle JS: che key Firebase, DSN Sentry, key Pusher trước khi lưu vào repo public.
const redact = (html) =>
  html
    .replace(/AIza[0-9A-Za-z_-]{35}/g, 'AIza<REDACTED>')
    .replace(/https?:\/\/[0-9a-f]{16,}@[a-z0-9.-]*sentry\.io\/\d+/g, '<SENTRY_DSN_REDACTED>')
    .replace(/(ingest\.[a-z0-9.-]*sentry\.io\/api\/)\d+/g, '$1<id>')
    .replaceAll(process.env.VITE_PUSHER_KEY || '\u0000', '<REDACTED>');
mkdirSync(out, { recursive: true });

const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new'] });
const rows = ['| Trang | Accessibility | Best Practices | Performance | SEO |', '|---|---|---|---|---|'];
try {
  for (const route of ROUTES) {
    const result = await lighthouse(`${base}${route}`, { port: chrome.port, output: 'html', onlyCategories: CATEGORIES, logLevel: 'error' });
    const score = (id) => Math.round((result.lhr.categories[id]?.score ?? 0) * 100);
    rows.push(`| ${route} | ${CATEGORIES.map(score).join(' | ')} |`);
    const name = route === '/' ? 'hub' : route.slice(1).replaceAll('/', '-');
    writeFileSync(`${out}/${name}.html`, redact(result.report));
    const failed = Object.values(result.lhr.audits).filter((a) => a.score === 0 && result.lhr.categories.accessibility.auditRefs.some((r) => r.id === a.id));
    if (failed.length) console.error(route, 'a11y audit lỗi:', failed.map((a) => a.id).join(', '));
  }
} finally {
  chrome.kill();
}
console.log(rows.join('\n'));
