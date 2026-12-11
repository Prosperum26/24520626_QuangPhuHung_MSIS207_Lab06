import { createInterface } from 'node:readline/promises';
import { google } from '@ai-sdk/google';
import { createQaAgent, runQaAgent } from './qaAgent.js';

const modelId = process.env.QA_AGENT_MODEL;
if (!modelId || !process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
  console.error('Cần QA_AGENT_MODEL và GOOGLE_GENERATIVE_AI_API_KEY trong Exercise_Lab06/.env');
  process.exit(1);
}

const terminal = createInterface({ input: process.stdin, output: process.stdout });
const prompt = process.argv[2] ?? 'Audit thư mục web/src, đề xuất patch cho từng lỗi.';

try {
  const text = await runQaAgent(createQaAgent({ model: google(modelId) }), prompt, async (toolName, input) => {
    process.stdout.write(`\n${toolName}:\n${JSON.stringify(input, null, 2)}\n`);
    return (await terminal.question('Duyệt? (y/N) ')).trim().toLowerCase() === 'y';
  });
  process.stdout.write(`${text}\n`);
} finally {
  terminal.close();
}
