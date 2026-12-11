import { McpServer } from '@modelcontextprotocol/server';
import { ROOT } from './root.js';
import { registerWcagTool } from './tools/auditWcag.js';
import { registerEnvLeakTool } from './tools/checkEnvLeaks.js';

// Tool đăng ký ở mcp/src/tools/, mỗi tool một file `registerXxxTool(server)` (project-rules.md §5.5).
export function createServer(root = ROOT) {
  const server = new McpServer({ name: 'lab06-exercise-mcp', version: '0.1.0' });
  registerEnvLeakTool(server, root);
  registerWcagTool(server, root);
  return server;
}
