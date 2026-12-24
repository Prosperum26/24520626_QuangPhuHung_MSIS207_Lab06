import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { MockLanguageModelV4 } from 'ai/test';
import { makeProject } from '../testKit.js';
import { callTool, say, scriptedModel } from './mockModel.js';
import { createQaAgent, runQaAgent } from './qaAgent.js';

const BEFORE = 'export const A = () => (\n  <button type="button"><svg /></button>\n);\n';
const patch = { file: 'A.tsx', line: 2, ariaLabel: 'Đóng' };
const roots: string[] = [];
async function project() {
  const root = await makeProject({ 'A.tsx': BEFORE });
  roots.push(root);
  return root;
}
afterAll(async () => {
  await Promise.all(roots.map((root) => rm(root, { recursive: true, force: true })));
});

describe('qaAgent', () => {
  it('model gọi tool mãi thì dừng sau 15 bước', async () => {
    const model = new MockLanguageModelV4({ doGenerate: async () => callTool('scan_env_secrets', { dir: '.' }) });
    const { steps } = await createQaAgent({ model, root: await project() }).generate({ prompt: 'audit' });
    expect(steps).toHaveLength(15);
  });

  it.each([
    [true, 'aria-label="Đóng"'],
    [false, '<button type="button">'],
  ])('propose_a11y_patch phải chờ người duyệt (approved=%s)', async (approved, expected) => {
    const root = await project();
    const model = scriptedModel([callTool('read_source', { file: 'A.tsx' }, 'c0'), callTool('propose_a11y_patch', patch), say('xong')]);
    const approve = vi.fn(async () => {
      expect(await readFile(path.join(root, 'A.tsx'), 'utf8')).toBe(BEFORE); // chưa ghi trước khi duyệt
      return approved;
    });
    const text = await runQaAgent(createQaAgent({ model, root }), 'sửa', approve);
    expect(approve).toHaveBeenCalledWith('propose_a11y_patch', patch);
    expect(text).toBe('xong');
    expect(await readFile(path.join(root, 'A.tsx'), 'utf8')).toContain(expected);
  });

  it.each([[{ ...patch, file: '../A.tsx' }], [{ ...patch, file: '.env' }], [{ ...patch, line: 1 }]])(
    'propose_a11y_patch từ chối %o dù đã duyệt',
    async (input) => {
      const root = await project();
      const model = scriptedModel([callTool('propose_a11y_patch', input), say('xong')]);
      await runQaAgent(createQaAgent({ model, root }), 'sửa', async () => true);
      expect(await readFile(path.join(root, 'A.tsx'), 'utf8')).toBe(BEFORE);
    },
  );
});
