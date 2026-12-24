import { McpServer } from '@modelcontextprotocol/server';
import { ROOT } from './root.js';
import { registerWcagRouteTool } from './tools/auditWcagRoute.js';
import { registerPatchTool } from './tools/proposeA11yPatch.js';
import { registerSecretsTool } from './tools/scanEnvSecrets.js';

// 3 tool của HW2 (slide 20, 31), mỗi tool một file `registerXxxTool(server)`.
export function createServer(root = ROOT) {
  const server = new McpServer({ name: 'mcp-audit-server', version: '0.2.0' });
  registerSecretsTool(server, root);
  registerWcagRouteTool(server);
  registerPatchTool(server, root);
  return server;
}
