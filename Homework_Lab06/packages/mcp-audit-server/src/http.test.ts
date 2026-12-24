import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import type { AddressInfo } from 'node:net';
import { createMcpFetch, startHttpServer } from './http.js';

const ORIGIN = 'http://127.0.0.1:3333';
const fetchMcp = createMcpFetch({ allowedOrigins: [ORIGIN] });
const listTools = { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} };

function post(headers: Record<string, string>, path = '/mcp') {
  return fetchMcp(
    new Request(`http://127.0.0.1:3333${path}`, {
      method: 'POST',
      headers: { host: '127.0.0.1:3333', 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
      body: JSON.stringify(listTools),
    }),
  );
}

describe('A3: MCP Streamable HTTP', () => {
  it('Origin ngoài allowlist → 403', async () => {
    const res = await post({ origin: 'https://evil.example' });
    expect(res.status).toBe(403);
    const body = (await res.json()) as { error: { message: string } };
    expect(body.error.message).toContain('evil.example');
  });

  it('Host lạ (DNS rebinding) → 403', async () => {
    const res = await post({ origin: ORIGIN, host: 'attacker.example:3333' });
    expect(res.status).toBe(403);
  });

  it('MCP-Protocol-Version lạ → 400', async () => {
    const res = await post({ origin: ORIGIN, 'mcp-protocol-version': '1999-01-01' });
    expect(res.status).toBe(400);
  });

  it('đường dẫn khác /mcp → 404', async () => {
    expect((await post({ origin: ORIGIN }, '/')).status).toBe(404);
  });

  it('client MCP thật qua HTTP (bind 127.0.0.1) liệt kê đủ 3 tool', async () => {
    const server = await startHttpServer({ port: 0, allowedOrigins: [ORIGIN] });
    const { address, port } = server.address() as AddressInfo;
    expect(address).toBe('127.0.0.1');
    const client = new Client({ name: 'http-test', version: '1.0.0' });
    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`)));
      const { tools } = await client.listTools();
      expect(tools.map((tool) => tool.name).sort()).toEqual(['audit_wcag_route', 'propose_a11y_patch', 'scan_env_secrets']);
    } finally {
      await client.close();
      server.close();
    }
  });
});
