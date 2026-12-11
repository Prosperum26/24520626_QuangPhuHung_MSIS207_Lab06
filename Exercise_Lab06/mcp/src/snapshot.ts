// E2-05: lấy accessibility tree của một trang qua Playwright MCP, dùng Edge có sẵn (không tải browser).
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const url = process.argv[2] ?? 'http://127.0.0.1:4173/ex0';
const client = new Client({ name: 'snapshot', version: '1.0.0' });
await client.connect(
  new StdioClientTransport({ command: 'npx', args: ['playwright-mcp', '--browser', 'msedge', '--headless', '--isolated'] }),
);

try {
  await client.callTool({ name: 'browser_navigate', arguments: { url } });
  const result = await client.callTool({ name: 'browser_snapshot', arguments: {} });
  for (const part of result.content) {
    if (part.type === 'text') process.stdout.write(`${part.text}\n`);
  }
} finally {
  await client.callTool({ name: 'browser_close', arguments: {} });
  await client.close();
}
