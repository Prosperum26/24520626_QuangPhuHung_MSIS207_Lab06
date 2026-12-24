// CLI QA agent. `--mock`: model kịch bản chạy trên dự án mẫu tạm (không cần key, không sửa repo thật).
// Không có --mock: Gemini qua @ai-sdk/google, cần QA_AGENT_MODEL và GOOGLE_GENERATIVE_AI_API_KEY trong Homework_Lab06/.env.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { google } from '@ai-sdk/google';
import type { LanguageModel } from 'ai';
import { ROOT } from '../root.js';
import { makeProject } from '../testKit.js';
import { PatchInput, proposeA11yPatch } from '../tools/proposeA11yPatch.js';
import { callTool, say, scriptedModel } from './mockModel.js';
import { createQaAgent, runQaAgent } from './qaAgent.js';

const mock = process.argv.includes('--mock');
const prompt = process.argv.slice(2).find((arg) => !arg.startsWith('--')) ?? 'Audit apps/web/src, đề xuất patch cho từng lỗi a11y.';

let model: LanguageModel;
let root = ROOT;
if (mock) {
  root = await makeProject({ 'src/Toolbar.tsx': 'export const Toolbar = ({ onClose }: { onClose: () => void }) => (\n  <button type="button" onClick={onClose}><svg aria-hidden="true" /></button>\n);\n' });
  model = scriptedModel([
    callTool('scan_env_secrets', { dir: '.' }, 'c1'),
    callTool('read_source', { file: 'src/Toolbar.tsx' }, 'c2'),
    callTool('propose_a11y_patch', { file: 'src/Toolbar.tsx', line: 2, ariaLabel: 'Đóng thanh công cụ' }, 'c3'),
    // Model kịch bản không đọc được kết quả duyệt, nên câu chốt trung tính; file sau khi chạy in ở cuối.
    say('Không lộ secret. Đã đề xuất aria-label cho nút đóng ở src/Toolbar.tsx:2.'),
  ]);
  process.stdout.write(`[mock] dự án mẫu: ${root}\n`);
} else {
  const modelId = process.env.QA_AGENT_MODEL;
  if (!modelId || !process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    console.error('Cần QA_AGENT_MODEL và GOOGLE_GENERATIVE_AI_API_KEY trong Homework_Lab06/.env, hoặc chạy với --mock');
    process.exit(1);
  }
  model = google(modelId);
}

const terminal = createInterface({ input: process.stdin });
// Iterator giữ lại các dòng đã nhập, nên chạy được cả khi stdin là pipe (echo y | ...); hết input thì coi là không duyệt.
const lines = terminal[Symbol.asyncIterator]();
const agent = createQaAgent({ model, root });
try {
  const text = await runQaAgent(agent, prompt, async (toolName, input) => {
    // Cho người duyệt xem diff trước (apply: false không ghi file).
    const preview = await proposeA11yPatch(root, PatchInput.parse({ ...(input as object), apply: false })).catch((error: unknown) => ({ diff: String(error) }));
    process.stdout.write(`\n${toolName} cần duyệt:\n${preview.diff}\n`);
    process.stdout.write('Duyệt? (y/N) ');
    const answer = await lines.next();
    const approved = !answer.done && answer.value.trim().toLowerCase() === 'y';
    process.stdout.write(`${approved ? 'y' : 'N'}\n`);
    return approved;
  });
  process.stdout.write(`\nagent: ${text}\n`);
  if (mock) process.stdout.write(`\nsau khi chạy:\n${await readFile(path.join(root, 'src/Toolbar.tsx'), 'utf8')}`);
} finally {
  terminal.close();
}
