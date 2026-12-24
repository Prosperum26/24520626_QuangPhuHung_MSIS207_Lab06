import { createMcpHandler, SUPPORTED_PROTOCOL_VERSIONS, validateHostHeader } from '@modelcontextprotocol/server';
import { createServer as createNodeServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { pathToFileURL } from 'node:url';
import { createServer } from './createServer.js';
import { ROOT } from './root.js';

// A3: MCP qua Streamable HTTP (slide 13, 33). Ba lớp chặn trước khi tới server MCP:
// 1. Origin phải nằm trong allowlist (chống web lạ gọi tool từ trình duyệt) → 403.
// 2. Host phải là localhost (chống DNS rebinding) → 403.
// 3. MCP-Protocol-Version nếu có phải là bản SDK hỗ trợ → 400.
// Server chỉ bind 127.0.0.1 nên máy khác trong mạng LAN không gọi được.
export interface HttpOptions {
  allowedOrigins: string[];
  root?: string;
}

const LOCAL_HOSTS = ['127.0.0.1', 'localhost', '[::1]'];

function jsonRpcError(status: number, message: string) {
  return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32000, message } }, { status });
}

export function createMcpFetch({ allowedOrigins, root = ROOT }: HttpOptions) {
  const handler = createMcpHandler(() => createServer(root), { responseMode: 'json' });
  return async (request: Request): Promise<Response> => {
    if (new URL(request.url).pathname !== '/mcp') return jsonRpcError(404, 'Not found: dùng /mcp');
    const origin = request.headers.get('origin');
    if (origin && !allowedOrigins.includes(origin)) return jsonRpcError(403, `Origin không được phép: ${origin}`);
    if (!validateHostHeader(request.headers.get('host'), LOCAL_HOSTS).ok) return jsonRpcError(403, 'Host không được phép');
    const version = request.headers.get('mcp-protocol-version');
    if (version && !SUPPORTED_PROTOCOL_VERSIONS.includes(version)) {
      return jsonRpcError(400, `MCP-Protocol-Version không hỗ trợ: ${version} (hỗ trợ ${SUPPORTED_PROTOCOL_VERSIONS.join(', ')})`);
    }
    return handler.fetch(request);
  };
}

// Node http → Web Request/Response (giữ stream để SSE chạy được).
async function toRequest(req: IncomingMessage): Promise<Request> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
  }
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD' && chunks.length > 0;
  return new Request(`http://${req.headers.host ?? '127.0.0.1'}${req.url ?? '/'}`, {
    method: req.method,
    headers,
    body: hasBody ? Buffer.concat(chunks) : undefined,
  });
}

async function send(res: ServerResponse, response: Response) {
  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (!response.body) return void res.end();
  for await (const chunk of response.body) res.write(chunk);
  res.end();
}

export function startHttpServer(options: HttpOptions & { port: number }) {
  const fetchMcp = createMcpFetch(options);
  const server = createNodeServer((req, res) => {
    toRequest(req)
      .then(fetchMcp)
      .then((response) => send(res, response))
      .catch((error: unknown) => {
        console.error('[mcp-http]', error);
        if (!res.headersSent) res.writeHead(500).end();
      });
  });
  return new Promise<typeof server>((resolve) => server.listen(options.port, '127.0.0.1', () => resolve(server)));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const port = Number(process.env.MCP_HTTP_PORT ?? 3333);
  const allowedOrigins = (process.env.MCP_ALLOWED_ORIGINS ?? `http://127.0.0.1:${port},http://localhost:${port}`).split(',');
  await startHttpServer({ port, allowedOrigins });
  console.error(`[mcp-http] http://127.0.0.1:${port}/mcp (origins: ${allowedOrigins.join(', ')})`);
}
