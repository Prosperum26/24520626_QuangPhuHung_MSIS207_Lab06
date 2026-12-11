import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { createServer } from './createServer.js';

// stdio: stdout chỉ chứa JSON-RPC, mọi log dùng console.error (slide 13, 26).
const server = createServer();
await server.connect(new StdioServerTransport());
console.error('[mcp] mcp-audit-server ready on stdio');
