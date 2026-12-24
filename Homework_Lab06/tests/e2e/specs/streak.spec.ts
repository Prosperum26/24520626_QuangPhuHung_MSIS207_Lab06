import { expect, test } from '@playwright/test';

const names = ['Saigon Stars', 'Hanoi Hawks', 'Da Nang Dolphins', 'Hue Herons', 'Can Tho Cranes', 'Vung Tau Waves', 'Man Dan FC', 'Nha Trang Tides'];
const summary = {
  team: 'Man Dan FC',
  streak: 4,
  recent: [
    { opponent: 'Can Tho Cranes', score: '1-4', result: 'L', playedAt: '2026-12-03T00:00:00.000Z' },
    { opponent: 'Hue Herons', score: '0-1', result: 'L', playedAt: '2026-11-26T00:00:00.000Z' },
  ],
  standing: {
    position: 7,
    fromBottom: 2,
    delta: 0,
    table: names.map((name, index) => ({ name, played: 10, points: 24 - index * 2, goalDiff: 10 - index * 3, position: index + 1 })),
  },
};

test('/streak: chuỗi thua, hạng thứ 2 từ dưới lên, bảng có tiêu đề, nút đủ 44px, console sạch', async ({ page }) => {
  const logs: string[] = [];
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) logs.push(m.text());
  });
  page.on('pageerror', (e) => logs.push(e.message));
  await page.route('**/api/v2/streak', (route) => route.fulfill({ json: summary }));

  await page.goto('/streak');
  const hero = page.getByRole('status', { name: 'Chuỗi thua hiện tại' });
  await expect(hero).toContainText('4');
  await expect(hero).toContainText('thứ 2 từ dưới lên');
  const table = page.getByRole('table', { name: 'Bảng xếp hạng' });
  await expect(table.getByRole('row')).toHaveCount(9);
  await expect(table.getByRole('row', { name: /Man Dan FC/ })).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('region', { name: 'Phản ứng fan sau trận' })).toBeVisible();

  // Mọi nút có tên và đủ 44px (WCAG 2.5.8 / slide 21).
  for (const button of await page.getByRole('button').all()) {
    await expect(button).toHaveAccessibleName(/\S/);
    const box = await button.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  if (process.env.EVIDENCE) await page.screenshot({ path: '../../evidence/hw3/streak.png', fullPage: true });

  await page.getByLabel('Đối thủ', { exact: true }).fill('Hue Herons');
  await page.getByLabel('Man Dan FC ghi').fill('2');
  await page.getByLabel('Đối thủ ghi').fill('1');
  await page.getByRole('button', { name: 'Lưu kết quả' }).click();
  await expect(page.getByRole('alert')).toContainText('đăng nhập');
  expect(logs).toEqual([]);
});
