import { rm } from 'node:fs/promises';
import { audit } from './audit.js';
import { FAKE_GOOGLE_KEY, makeProject } from './testKit.js';

const roots: string[] = [];
afterAll(async () => {
  await Promise.all(roots.map((root) => rm(root, { recursive: true, force: true })));
});

async function project(files: Record<string, string>) {
  const root = await makeProject(files);
  roots.push(root);
  return root;
}

describe('audit (gate CI)', () => {
  it('gộp vi phạm của cả 2 tool, không in giá trị secret', async () => {
    const root = await project({ 'k.ts': `export const k = '${FAKE_GOOGLE_KEY}';`, 'A.tsx': 'export const A = () => <button />;' });
    const lines = await audit(root);
    expect(lines).toEqual([
      expect.stringMatching(/^google-api-key k\.ts:1 /),
      expect.stringMatching(/^button-no-name A\.tsx:1 /),
    ]);
    expect(lines.join()).not.toContain(FAKE_GOOGLE_KEY);
  });

  it('dự án sạch thì rỗng', async () => {
    expect(await audit(await project({ 'a.ts': 'export const a = 1;' }))).toEqual([]);
  });
});
