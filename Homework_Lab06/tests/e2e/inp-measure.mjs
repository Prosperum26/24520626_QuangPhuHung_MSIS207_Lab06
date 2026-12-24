// A4-02 (chạy tay, không nằm trong test suite): đo độ trễ tương tác trên /agent-console khi token đang đổ về.
// Cần: api chạy ở :3001 (npm run dev -w apps/api) và bản build web ở :5173
// (npm run build -w apps/web && npm run preview -w apps/web -- --port 5173 --strictPort).
// Dùng: node tests/e2e/inp-measure.mjs [baseUrl] [số lần mỗi chế độ]
/* global process, console, PerformanceObserver, performance, window */
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:5173';
const runs = Number(process.argv[3] ?? 3);
const LABELS = { naive: /Mỗi chunk/, batched: /Gom theo frame/ };

async function measure(browser, mode) {
  const page = await browser.newPage();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); // giả lập máy yếu như Lighthouse mobile
  await page.addInitScript(() => {
    window.__events = [];
    window.__longTasks = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__events.push(e.duration);
    }).observe({ type: 'event', durationThreshold: 16, buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__longTasks.push(e.duration);
    }).observe({ type: 'longtask', buffered: true });
  });
  await page.goto(`${base}/agent-console`, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: LABELS[mode] }).check();
  await page.evaluate(() => {
    window.__events.length = 0;
    window.__longTasks.length = 0;
  });
  const started = Date.now();
  await page.getByRole('button', { name: 'Chạy stream' }).click();
  const tryButton = page.getByRole('button', { name: /Bấm thử/ });
  for (let i = 0; i < 20; i++) {
    await tryButton.click();
    await page.waitForTimeout(100);
  }
  await page.getByText(/token, xong/).waitFor({ timeout: 60_000 });
  const elapsed = Date.now() - started;
  const { events, longTasks } = await page.evaluate(() => ({ events: window.__events, longTasks: window.__longTasks }));
  await page.close();
  const max = Math.round(Math.max(0, ...events));
  const longTotal = Math.round(longTasks.reduce((a, b) => a + b, 0));
  return { max, slowEvents: events.length, longTasks: longTasks.length, longTotal, elapsed };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const browser = await chromium.launch();
const lines = [`/agent-console, 1500 token, CPU throttle 4x, ${runs} lần mỗi chế độ, 20 click "Bấm thử" mỗi lần`, ''];
lines.push('| Chế độ | Event dài nhất (ms) | Số event > 16 ms | Long task | Tổng long task (ms) | Thời gian stream (ms) |');
lines.push('|---|---|---|---|---|---|');
for (const mode of ['naive', 'batched']) {
  const results = [];
  for (let i = 0; i < runs; i++) results.push(await measure(browser, mode));
  const pick = (key) => median(results.map((r) => r[key]));
  lines.push(`| ${mode} | ${pick('max')} | ${pick('slowEvents')} | ${pick('longTasks')} | ${pick('longTotal')} | ${pick('elapsed')} |`);
  for (const [i, r] of results.entries()) console.error(`${mode} #${i + 1}`, JSON.stringify(r));
}
await browser.close();
lines.push('', '(giá trị trung vị; "event dài nhất" là cận trên của INP trong lần chạy đó)');
console.log(lines.join('\n'));
