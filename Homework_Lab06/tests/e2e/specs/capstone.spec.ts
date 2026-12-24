import { expect, test, type Page } from '@playwright/test';

const reels = [1, 2].map((n) => ({
  _id: String(n).repeat(24),
  title: `Handcam POV ván ${n}`,
  player: n === 1 ? 'Himass' : 'TanVuu',
  videoUrl: `/reels/clip-${n}.mp4`,
  recordedAt: `2026-09-20T1${n}:00:00.000Z`,
  signatures: n * 5,
}));
const streak = { team: 'Man Dan FC', streak: 4, recent: [], standing: { position: 7, fromBottom: 2, delta: 0, table: [] } };

function watchConsole(page: Page) {
  const logs: string[] = [];
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) logs.push(m.text());
  });
  page.on('pageerror', (e) => logs.push(e.message));
  return logs;
}

async function mockApi(page: Page) {
  await page.route('**/api/v2/reels', (route) => route.fulfill({ json: reels }));
  await page.route('**/api/v2/petition', (route) => route.fulfill({ json: { total: 15 } }));
  await page.route('**/api/v2/streak', (route) => route.fulfill({ json: streak }));
}

async function expectTargets44(page: Page) {
  for (const target of await page.locator('main').getByRole('button').all()) {
    await expect(target).toHaveAccessibleName(/\S/);
    expect((await target.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
}

test('hub /: 2 thẻ track với số liệu từ API', async ({ page }) => {
  const logs = watchConsole(page);
  await mockApi(page);
  await page.goto('/');
  await expect(page.getByRole('region', { name: /Track A/ })).toContainText('15');
  await expect(page.getByRole('region', { name: /Track B/ })).toContainText('4');
  await expectTargets44(page);
  if (process.env.EVIDENCE) await page.screenshot({ path: '../../evidence/capstone/hub.png', fullPage: true });
  await page.getByRole('link', { name: 'Mở streak tracker' }).click();
  await expect(page).toHaveURL(/\/streak$/);
  expect(logs).toEqual([]);
});

test('/pulse/reels: reels, WebMCP đọc tự chạy, tool ghi hỏi consent và huỷ thì không POST', async ({ page }) => {
  const logs = watchConsole(page);
  await mockApi(page);
  const posts: string[] = [];
  page.on('request', (req) => {
    if (req.method() === 'POST') posts.push(req.url());
  });
  await page.goto('/pulse/reels');
  await expect(page.getByRole('article')).toHaveCount(2);
  await expectTargets44(page);

  await page.getByRole('button', { name: 'Gọi get_pulse_stats' }).click();
  await expect(page.getByRole('list', { name: 'Nhật ký gọi tool' })).toContainText('"signatures":15');

  await page.getByRole('button', { name: 'Gọi sign_petition' }).click();
  const dialog = page.getByRole('dialog', { name: 'Xác nhận thao tác của agent' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Huỷ' })).toBeFocused();
  if (process.env.EVIDENCE) await page.screenshot({ path: '../../evidence/capstone/consent.png' });
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('list', { name: 'Nhật ký gọi tool' })).toContainText('Người dùng đã huỷ');
  expect(posts).toEqual([]);

  const llms = await page.request.get('/llms.txt');
  expect(await llms.text()).toContain('sign_petition');
  expect(logs).toEqual([]);
});
