import { expect, test } from '@playwright/test';

// EVIDENCE=1 thì chụp ảnh vào evidence/ (E0-08).
const shot = async (page: import('@playwright/test').Page, name: string) => {
  if (process.env.EVIDENCE) await page.screenshot({ path: `evidence/${name}.png`, fullPage: true });
};

test('feed Sprint 1: không warning console, nút đủ 44px, dialog đăng nhập dùng được', async ({ page }) => {
  const logs: string[] = [];
  page.on('console', (message) => {
    if (['warning', 'error'].includes(message.type())) logs.push(message.text());
  });
  page.on('pageerror', (error) => logs.push(error.message));

  await page.goto('/ex0');
  await expect(page.getByRole('article')).toHaveCount(2);

  const like = page.getByRole('button', { name: 'Thích bài của An' });
  await like.click();
  await expect(like).toHaveAttribute('aria-pressed', 'true');

  for (const button of await page.getByRole('button').all()) {
    const box = await button.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.width).toBeGreaterThanOrEqual(44);
  }
  await shot(page, 'ex0-feed');

  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await page.getByRole('button', { name: 'Gửi', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Email');
  await shot(page, 'ex0-dialog');
  await page.keyboard.press('Escape');

  await page.getByLabel('Mô tả').fill('Handcam ván 4');
  await page.getByLabel(/Ảnh/).setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('x') });
  await page.getByRole('button', { name: 'Gửi bằng chứng' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Đã nhận' })).toBeVisible();

  expect(logs).toEqual([]);
});
