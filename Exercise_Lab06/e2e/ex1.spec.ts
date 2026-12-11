import { expect, test } from '@playwright/test';

test('/ex1 tải feed từ API; chưa đăng nhập thì không đăng được', async ({ page }) => {
  await page.route('**/api/v2/posts', (route) => route.fulfill({ json: [] }));
  await page.goto('/ex1');
  await expect(page.getByText('Chưa có bằng chứng nào.')).toBeVisible();

  await page.getByLabel('Mô tả').fill('Handcam ván 4');
  await page.getByLabel(/Ảnh/).setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('x') });
  await page.getByRole('button', { name: 'Gửi bằng chứng' }).click();
  await expect(page.getByRole('alert')).toContainText('đăng nhập');
  if (process.env.EVIDENCE) await page.screenshot({ path: 'evidence/ex1-upload.png', fullPage: true });
});
