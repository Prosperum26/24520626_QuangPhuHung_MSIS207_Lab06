import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { MockLanguageModelV4 } from 'ai/test';
import { makeProject } from '../testKit.js';
import { createQaAgent, runQaAgent } from './qaAgent.js';

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 1, text: 1, reasoning: 0 },
};
const callTool = (toolName: string, input: object, id = 'call-1') => ({
  content: [{ type: 'tool-call' as const, toolCallId: id, toolName, input: JSON.stringify(input) }],
  finishReason: { unified: 'tool-calls' as const, raw: undefined },
  usage,
  warnings: [],
});
const say = (text: string) => ({
  content: [{ type: 'text' as const, text }],
  finishReason: { unified: 'stop' as const, raw: undefined },
  usage,
  warnings: [],
});

const BEFORE = 'export const A = () => <button type="button" />;\n';
const patch = { file: 'A.tsx', find: 'type="button"', replace: 'type="button" aria-label="Đóng"' };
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
    const model = new MockLanguageModelV4({ doGenerate: async () => callTool('auditWcag', { dir: '.' }) });
    const { steps } = await createQaAgent({ model, root: await project() }).generate({ prompt: 'audit' });
    expect(steps).toHaveLength(15);
  });

  it.each([
    [true, 'aria-label="Đóng"'],
    [false, 'type="button" />'],
  ])('applyPatch phải chờ người duyệt (approved=%s)', async (approved, expected) => {
    const root = await project();
    const model = new MockLanguageModelV4({ doGenerate: [callTool('applyPatch', patch), say('xong')] });
    const approve = vi.fn(async () => {
      expect(await readFile(path.join(root, 'A.tsx'), 'utf8')).toBe(BEFORE); // chưa ghi trước khi duyệt
      return approved;
    });
    const text = await runQaAgent(createQaAgent({ model, root }), 'sửa', approve);
    expect(approve).toHaveBeenCalledWith('applyPatch', patch);
    expect(text).toBe('xong');
    expect(await readFile(path.join(root, 'A.tsx'), 'utf8')).toContain(expected);
  });

  it.each([
    [{ ...patch, file: '../A.tsx' }],
    [{ ...patch, file: '.env' }],
    [{ ...patch, find: 'khong-co' }],
  ])('applyPatch từ chối %o dù đã duyệt', async (input) => {
    const root = await project();
    const model = new MockLanguageModelV4({ doGenerate: [callTool('applyPatch', input), say('xong')] });
    await runQaAgent(createQaAgent({ model, root }), 'sửa', async () => true);
    expect(await readFile(path.join(root, 'A.tsx'), 'utf8')).toBe(BEFORE);
  });
});
