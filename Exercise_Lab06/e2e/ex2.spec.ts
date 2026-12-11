import { expect, test } from '@playwright/test';

// Audit bằng accessibility tree (slide 14): không cần ảnh, bắt được nút mất tên.
test('snapshot feed /ex0: mọi nút, ảnh, ô nhập đều có tên', async ({ page }) => {
  await page.goto('/ex0');
  await expect(page.getByRole('article').first()).toBeVisible();
  const snapshot = await page.getByRole('main').ariaSnapshot();

  expect(snapshot).toContain('button "Thích bài của');
  const unnamed = snapshot.split('\n').filter((line) => /^\s*- (button|link|textbox|img)(?!\s+")/.test(line));
  expect(unnamed).toEqual([]);
});
