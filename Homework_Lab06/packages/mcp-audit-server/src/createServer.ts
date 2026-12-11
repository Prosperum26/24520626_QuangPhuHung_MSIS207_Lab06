import { McpServer } from '@modelcontextprotocol/server';

// Tool đăng ký ở src/tools/, mỗi tool một file `registerXxxTool(server)` (project-rules.md §5.5).
export function createServer() {
  return new McpServer({ name: 'mcp-audit-server', version: '0.1.0' });
}
