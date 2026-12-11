import { expect, test } from '@playwright/test';

test('trang chủ có landmark main và tiêu đề', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
