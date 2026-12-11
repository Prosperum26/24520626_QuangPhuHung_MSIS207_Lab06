// Bằng chứng E2: client MCP thật nói chuyện với server qua stdio.
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const client = new Client({ name: 'smoke', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: 'npx', args: ['tsx', 'src/server.ts'], env: process.env as Record<string, string> }));

const { tools } = await client.listTools();
process.stdout.write(`tools: ${tools.map((tool) => tool.name).join(', ')}\n`);
for (const { name } of tools) {
  const result = await client.callTool({ name, arguments: { dir: process.argv[2] ?? '.' } });
  process.stdout.write(`${name} isError=${result.isError ?? false}\n${JSON.stringify(result.structuredContent, null, 2)}\n`);
}
await client.close();
