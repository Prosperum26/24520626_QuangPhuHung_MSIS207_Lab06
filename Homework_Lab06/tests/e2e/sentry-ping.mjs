// Bằng chứng U-02 (chạy tay, không nằm trong test suite): mở web dev với ?sentry-test=1,
// bấm qua vài trang để có pageload/navigation + INP, chờ request tới Sentry ingest.
// Dùng: npm run dev -w apps/web (terminal khác) rồi `node tests/e2e/sentry-ping.mjs`.
/* global process, URL, console */
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:5173';
const browser = await chromium.launch();
const page = await browser.newPage();
const sent = [];
page.on('response', (res) => {
  if (/ingest\.[a-z.]*sentry\.io/.test(res.url())) sent.push(`${res.request().method()} ${new URL(res.url()).pathname} -> ${res.status()}`);
});
await page.goto(`${base}/?sentry-test=1`, { waitUntil: 'networkidle' });
await page.getByRole('link', { name: /HW3/ }).click();
await page.getByRole('link', { name: /HW1/ }).click();
await page.waitForTimeout(6000);
await browser.close();
console.log(sent.length ? sent.join('\n') : 'Không thấy request nào tới Sentry');
