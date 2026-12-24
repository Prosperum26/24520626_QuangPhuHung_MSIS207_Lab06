import { execFileSync } from 'node:child_process';
import { readFile, rm } from 'node:fs/promises';
import { createServer as createHttpServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { createServer } from '../createServer.js';
import { FAKE_GOOGLE_KEY, makeProject } from '../testKit.js';
import { findIssues } from './auditWcagRoute.js';

const roots: string[] = [];

async function connect(files: Record<string, string>) {
  const root = await makeProject(files);
  roots.push(root);
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '1.0.0' });
  await createServer(root).connect(serverSide);
  await client.connect(clientSide);
  return { root, client, call: (name: string, args: Record<string, unknown>) => client.callTool({ name, arguments: args }) };
}

afterAll(async () => {
  await Promise.all(roots.map((root) => rm(root, { recursive: true, force: true })));
});

describe('MCP server', () => {
  it('liệt kê 3 tool, chỉ propose_a11y_patch không read-only, tool nào cũng có outputSchema', async () => {
    const { client } = await connect({});
    const { tools } = await client.listTools();
    expect(tools.map((tool) => [tool.name, tool.annotations?.readOnlyHint]).sort()).toEqual([
      ['audit_wcag_route', true],
      ['propose_a11y_patch', false],
      ['scan_env_secrets', true],
    ]);
    for (const tool of tools) expect(tool.outputSchema).toBeDefined();
  });

  it('chạy qua stdio thật: stdout chỉ có JSON-RPC nên client parse được (Challenge C)', async () => {
    const client = new Client({ name: 'stdio-test', version: '1.0.0' });
    const cwd = path.resolve(import.meta.dirname, '../..');
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['--import', 'tsx', 'src/server.ts'], cwd, stderr: 'ignore' }));
    try {
      const { tools } = await client.listTools();
      expect(tools).toHaveLength(3);
    } finally {
      await client.close();
    }
  }, 30_000);
});

describe('scan_env_secrets', () => {
  it('phát hiện secret cài sẵn, trả isError + structuredContent, không lộ giá trị', async () => {
    const { call } = await connect({ 'src/config.ts': `export const key = '${FAKE_GOOGLE_KEY}';\n` });
    const result = await call('scan_env_secrets', { dir: '.' });
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toMatchObject({ clean: false, findings: [{ rule: 'google-api-key', file: 'src/config.ts', line: 1 }] });
    expect(JSON.stringify(result)).not.toContain(FAKE_GOOGLE_KEY);
  });

  it('báo .env chưa gitignore; .env đã ignore thì bỏ qua', async () => {
    const env = `API_SECRET=${'s'.repeat(20)}\n`;
    const { call, root } = await connect({ '.env': env });
    execFileSync('git', ['init', '-q'], { cwd: root });
    expect((await call('scan_env_secrets', { dir: '.' })).structuredContent).toMatchObject({
      findings: expect.arrayContaining([expect.objectContaining({ rule: 'env-not-ignored', file: '.env' })]),
    });
    const ignored = await connect({ '.env': env, '.gitignore': '.env\n' });
    execFileSync('git', ['init', '-q'], { cwd: ignored.root });
    expect((await ignored.call('scan_env_secrets', { dir: '.' })).structuredContent).toMatchObject({ clean: true });
  });

  it.each(['khong-ton-tai', '..'])('dir "%s" trả isError dạng text, server vẫn sống', async (dir) => {
    const { call, client } = await connect({});
    const result = await call('scan_env_secrets', { dir });
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toBeUndefined();
    await expect(client.listTools()).resolves.toBeDefined();
  });
});

describe('audit_wcag_route', () => {
  const BAD = `<!doctype html><html lang="vi"><title>t</title><body>
    <h1>Feed</h1><h3>Nhảy cấp</h3>
    <button><svg aria-hidden="true"></svg></button>
    <a href="/x"></a>
    <input type="text">
    <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">
    <button>Gửi</button><label>Tên <input type="text"></label><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Logo">
  </body></html>`;
  let http: Server;
  let base = '';
  beforeAll(async () => {
    http = createHttpServer((req, res) => {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(req.url === '/bad' ? BAD : '<!doctype html><html lang="vi"><title>t</title><body><h1>Ok</h1><button>Gửi</button></body></html>');
    });
    await new Promise<void>((resolve) => http.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
  });
  afterAll(() => new Promise<void>((resolve) => http.close(() => resolve())));

  it('trang có lỗi: báo đúng nút, link, ô nhập, ảnh không tên và heading nhảy cấp', async () => {
    const { call } = await connect({});
    const result = await call('audit_wcag_route', { url: `${base}/bad` });
    expect(result.isError).toBe(true);
    const rules = (result.structuredContent as { findings: { rule: string }[] }).findings.map((f) => f.rule).sort();
    expect(rules).toEqual(['button-no-name', 'heading-skip', 'img-no-alt', 'input-no-label', 'link-no-name']);
  }, 30_000);

  it('trang sạch: clean, không isError', async () => {
    const { call } = await connect({});
    const result = await call('audit_wcag_route', { url: `${base}/ok` });
    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toMatchObject({ clean: true, findings: [] });
  }, 30_000);

  it('từ chối URL không phải http(s)', async () => {
    const { call } = await connect({});
    const result = await call('audit_wcag_route', { url: 'file:///etc/passwd' });
    expect(result.isError).toBe(true);
  });

  it('findIssues đọc dòng YAML bị bọc nháy đơn (tên có dấu :), không báo heading-skip giả', () => {
    const snapshot = [
      '- heading "S3T Pulse" [level=1]',
      `- 'heading "Hub: Civic & Media" [level=2]'`,
      `  - 'heading "Track A · #Justice" [level=3]'`,
      `  - 'button "It''s: ok"'`,
    ].join('\n');
    expect(findIssues(snapshot, 'u')).toEqual([]);
    expect(findIssues(`- heading "A" [level=1]\n- 'heading "B: c" [level=3]'`, 'u').map((f) => f.rule)).toEqual(['heading-skip']);
  });

  it('findIssues đọc được snapshot YAML', () => {
    const snapshot = ['- heading "A" [level=1]', '- heading "B" [level=2]', '- button "Gửi"', '- link:', '  - /url: /x'].join('\n');
    expect(findIssues(snapshot, 'u').map((f) => [f.rule, f.line])).toEqual([['link-no-name', 4]]);
  });
});

describe('propose_a11y_patch', () => {
  const SRC = 'export const A = () => (\n  <button type="button" onClick={() => {}}><svg /></button>\n);\n';

  it('mặc định chỉ trả unified diff, không ghi file', async () => {
    const { call, root } = await connect({ 'src/A.tsx': SRC });
    const result = await call('propose_a11y_patch', { file: 'src/A.tsx', line: 2, ariaLabel: 'Đóng' });
    expect(result.structuredContent).toMatchObject({ applied: false });
    expect((result.structuredContent as { diff: string }).diff).toContain('+  <button aria-label="Đóng" type="button"');
    expect(await readFile(path.join(root, 'src/A.tsx'), 'utf8')).toBe(SRC);
  });

  it('apply: true mới ghi file', async () => {
    const { call, root } = await connect({ 'src/A.tsx': SRC });
    await call('propose_a11y_patch', { file: 'src/A.tsx', line: 2, ariaLabel: 'Đóng', apply: true });
    expect(await readFile(path.join(root, 'src/A.tsx'), 'utf8')).toContain('<button aria-label="Đóng" type="button"');
  });

  it.each([
    [{ file: '../A.tsx', line: 2, ariaLabel: 'x', apply: true }],
    [{ file: '.env', line: 1, ariaLabel: 'x', apply: true }],
    [{ file: 'src/A.tsx', line: 2, ariaLabel: '" onClick={hack}', apply: true }],
    [{ file: 'src/A.tsx', line: 1, ariaLabel: 'x', apply: true }],
  ])('từ chối %o và không ghi gì', async (input) => {
    const { call, root } = await connect({ 'src/A.tsx': SRC });
    expect((await call('propose_a11y_patch', input)).isError).toBe(true);
    expect(await readFile(path.join(root, 'src/A.tsx'), 'utf8')).toBe(SRC);
  });
});
