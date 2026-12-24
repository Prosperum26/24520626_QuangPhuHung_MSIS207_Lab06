import { expect, test } from '@playwright/test';

const image = 'https://res.cloudinary.com/demo/image/upload/evidence.png';
// Ảnh giả cho e2e: không phụ thuộc mạng.
const svg = (label: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#1d4ed8"/><text x="320" y="190" font-size="32" fill="#fff" text-anchor="middle">${label}</text></svg>`;
const posts = [
  { _id: 'p1', authorUid: 'u1', username: 'An', caption: 'Handcam ván 3', mediaUrl: image, createdAt: '2026-12-01T09:30:00.000Z' },
  { _id: 'p2', authorUid: 'u2', username: 'Bình', caption: 'Biểu đồ độ giật', mediaUrl: image, createdAt: '2026-11-30T14:00:00.000Z' },
];

test('/feed: stories, thẻ bằng chứng a11y, chưa đăng nhập thì không đăng được, console sạch', async ({ page }) => {
  const logs: string[] = [];
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) logs.push(m.text());
  });
  page.on('pageerror', (e) => logs.push(e.message));
  await page.route('**/api/v2/posts', (route) => route.fulfill({ json: posts }));
  await page.route('https://res.cloudinary.com/**', (route) => route.fulfill({ contentType: 'image/svg+xml', body: svg('Handcam POV') }));

  await page.goto('/feed');
  await expect(page.getByRole('region', { name: 'Stories sự cố' })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(2);

  const verify = page.getByRole('button', { name: 'Xác minh bằng chứng của An' });
  await verify.click();
  await expect(verify).toHaveAttribute('aria-pressed', 'true');

  for (const button of await page.getByRole('button').all()) {
    const box = await button.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.width).toBeGreaterThanOrEqual(44);
  }
  if (process.env.EVIDENCE) await page.screenshot({ path: '../../evidence/hw1/feed.png', fullPage: true });

  await page.getByLabel('Mô tả').fill('Handcam ván 4');
  await page.getByLabel(/Ảnh/).setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('x') });
  await page.getByRole('button', { name: 'Gửi bằng chứng' }).click();
  await expect(page.getByRole('alert')).toContainText('đăng nhập');
  expect(logs).toEqual([]);
});
