import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { appendFileSync, mkdirSync } from 'node:fs';

// A4-03: audit a11y tự động cho mọi trang. axe-core kiểm contrast 4.5:1, nhãn, landmark (WCAG 2.2 AA);
// phần axe không kiểm được thì tự kiểm: vùng bấm 44px, focus nhìn thấy được, không bẫy bàn phím.
const ROUTES = ['/', '/feed', '/streak', '/pulse/reels', '/agent-console', '/admin/audit'];
const REPORT = '../../evidence/a4/a11y-audit.txt';

async function mockApi(page: Page) {
  await page.route('**/api/v2/reels', (r) =>
    r.fulfill({ json: [{ _id: '1'.repeat(24), title: 'Handcam POV', player: 'Himass', videoUrl: '/reels/clip-1.mp4', recordedAt: '2026-09-20T10:00:00.000Z', signatures: 5 }] }),
  );
  await page.route('**/api/v2/petition', (r) => r.fulfill({ json: { total: 5 } }));
  await page.route('**/api/v2/streak', (r) =>
    r.fulfill({ json: { team: 'Man Dan FC', streak: 4, recent: [], standing: { position: 7, fromBottom: 2, delta: 0, table: [] } } }),
  );
  await page.route('**/api/v2/posts*', (r) => r.fulfill({ json: { items: [], nextCursor: null } }));
}

function log(line: string) {
  if (!process.env.EVIDENCE) return;
  mkdirSync('../../evidence/a4', { recursive: true });
  appendFileSync(REPORT, `${line}\n`);
}

for (const route of ROUTES) {
  test(`a11y ${route}`, async ({ page }) => {
    await mockApi(page);
    await page.goto(route);
    await expect(page.getByRole('main')).toBeVisible();
    await page.waitForLoadState('networkidle');

    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    const violations = axe.violations.map((v) => `${v.id} (${v.nodes.length})`);

    const small: string[] = [];
    for (const target of await page.locator('main').getByRole('button').all()) {
      const box = await target.boundingBox();
      if (box && box.height < 44) small.push(`${(await target.textContent())?.trim()} ${Math.round(box.height)}px`);
    }

    // Tab 40 lần: focus phải đi qua được nhiều phần tử (không bẫy) và luôn có outline nhìn thấy.
    const seen = new Set<string>();
    const noOutline: string[] = [];
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const label = `${el.tagName.toLowerCase()}:${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}`;
        return { label, outline: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0 };
      });
      if (!info) continue;
      seen.add(info.label);
      if (!info.outline) noOutline.push(info.label);
    }

    log(`${route}: axe passes=${axe.passes.length} violations=[${violations.join(', ')}] small=[${small.join(', ')}] focusable=${seen.size} noOutline=[${[...new Set(noOutline)].join(', ')}]`);
    expect(violations).toEqual([]);
    expect(small).toEqual([]);
    expect(seen.size).toBeGreaterThan(3);
    expect(noOutline).toEqual([]);
  });
}
