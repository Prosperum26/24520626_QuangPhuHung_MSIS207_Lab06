// Bằng chứng HW2: client MCP thật nói chuyện với server qua stdio, liệt kê 3 tool và gọi 2 tool read-only.
// Dùng: npm run smoke -- <url cần audit>   (mặc định http://localhost:5173/feed)
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const url = process.argv[2] ?? 'http://localhost:5173/feed';
const client = new Client({ name: 'smoke', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: ['--import', 'tsx', 'src/server.ts'] }));

const show = async (name: string, args: Record<string, unknown>) => {
  const result = await client.callTool({ name, arguments: args });
  const body = result.structuredContent ?? result.content;
  process.stdout.write(`\n## ${name} ${JSON.stringify(args)} isError=${result.isError ?? false}\n${JSON.stringify(body, null, 2)}\n`);
};

const { tools } = await client.listTools();
process.stdout.write(`tools: ${tools.map((tool) => `${tool.name} (readOnlyHint=${tool.annotations?.readOnlyHint})`).join(', ')}\n`);
await show('scan_env_secrets', { dir: 'apps' });
await show('audit_wcag_route', { url });
// propose_a11y_patch sửa file nên không gọi trên repo thật: xem transcript `npm run agent:mock` (evidence/hw2/agent-mock.txt).
await client.close();
