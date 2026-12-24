import { expect, test } from '@playwright/test';

// A2-04: /admin/audit khi chưa đăng nhập chỉ nhắc đăng nhập, không gọi API kiểm duyệt.
// Luồng moderator (token Firebase thật) được test ở AuditPage.test.tsx và rbac.test.ts.
test('/admin/audit: chưa đăng nhập thì không gọi /moderation, console sạch', async ({ page }) => {
  const logs: string[] = [];
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) logs.push(m.text());
  });
  const moderation: string[] = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/v2/moderation')) moderation.push(req.url());
  });
  await page.goto('/admin/audit');
  await expect(page.getByRole('heading', { name: 'Moderation Audit' })).toBeVisible();
  await expect(page.getByText(/Đăng nhập bằng tài khoản moderator/)).toBeVisible();
  await page.getByRole('link', { name: /Moderation Audit/ }).click();
  expect(moderation).toEqual([]);
  expect(logs).toEqual([]);
});
