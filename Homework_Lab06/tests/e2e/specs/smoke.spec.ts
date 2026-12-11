import { expect, test } from '@playwright/test';

test('hub S3T Pulse có landmark main và tiêu đề', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
