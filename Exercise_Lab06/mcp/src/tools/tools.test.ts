import { execFileSync } from 'node:child_process';
import { rm } from 'node:fs/promises';
import { Client } from '@modelcontextprotocol/client';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { createServer } from '../createServer.js';
import { FAKE_GOOGLE_KEY, makeProject } from '../testKit.js';

const roots: string[] = [];

async function connect(files: Record<string, string>) {
  const root = await makeProject(files);
  roots.push(root);
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '1.0.0' });
  await createServer(root).connect(serverSide);
  await client.connect(clientSide);
  return {
    root,
    client,
    call: (name: string, dir = '.') => client.callTool({ name, arguments: { dir } }),
  };
}

afterAll(async () => {
  await Promise.all(roots.map((root) => rm(root, { recursive: true, force: true })));
});

describe('MCP server', () => {
  it('liệt kê 2 tool read-only có outputSchema', async () => {
    const { client } = await connect({});
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual(['audit_wcag_buttons', 'check_env_leaks']);
    for (const tool of tools) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
      expect(tool.outputSchema).toBeDefined();
    }
  });
});

describe('check_env_leaks', () => {
  it('phát hiện secret cài sẵn, trả isError + structuredContent, không lộ giá trị', async () => {
    const { call } = await connect({ 'src/config.ts': `export const key = '${FAKE_GOOGLE_KEY}';\n` });
    const result = await call('check_env_leaks');
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toMatchObject({
      clean: false,
      findings: [{ rule: 'google-api-key', file: 'src/config.ts', line: 1 }],
    });
    expect(JSON.stringify(result)).not.toContain(FAKE_GOOGLE_KEY);
  });

  it('dự án sạch thì không có isError', async () => {
    const { call } = await connect({ 'src/a.ts': 'export const a = process.env.API_KEY;\n' });
    const result = await call('check_env_leaks');
    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toMatchObject({ clean: true, findings: [] });
  });

  it('báo .env chưa gitignore; .env đã ignore thì bỏ qua', async () => {
    const env = `API_SECRET=${'s'.repeat(20)}\n`;
    const { call, root } = await connect({ '.env': env });
    execFileSync('git', ['init', '-q'], { cwd: root });
    expect((await call('check_env_leaks')).structuredContent).toMatchObject({
      findings: expect.arrayContaining([expect.objectContaining({ rule: 'env-not-ignored', file: '.env' })]),
    });
    const ignored = await connect({ '.env': env, '.gitignore': '.env\n' });
    execFileSync('git', ['init', '-q'], { cwd: ignored.root });
    expect((await ignored.call('check_env_leaks')).structuredContent).toMatchObject({ clean: true });
  });

  it.each(['khong-ton-tai', '..', '../..'])('dir "%s" trả isError dạng text, server vẫn sống', async (dir) => {
    const { call, client } = await connect({});
    const result = await call('check_env_leaks', dir);
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toBeUndefined();
    await expect(client.listTools()).resolves.toBeDefined();
  });
});

describe('audit_wcag_buttons', () => {
  it('phát hiện <div onClick> và nút không có tên', async () => {
    const { call } = await connect({
      'src/Bad.tsx': [
        'export const Bad = ({ f }: { f: () => void }) => (',
        '  <>',
        '    <div onClick={f}>Like</div>',
        '    <button type="button" onClick={f}><svg aria-hidden="true" /></button>',
        '  </>',
        ');',
      ].join('\n'),
    });
    const result = await call('audit_wcag_buttons');
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toMatchObject({
      findings: [
        { rule: 'clickable-non-interactive', file: 'src/Bad.tsx', line: 3 },
        { rule: 'button-no-name', file: 'src/Bad.tsx', line: 4 },
      ],
    });
  });

  it('không báo nút có chữ, aria-label, biểu thức, ảnh có alt hoặc component con', async () => {
    const { call } = await connect({
      'src/Good.tsx': [
        'export const Good = ({ label, Icon }: { label: string; Icon: () => null }) => (',
        '  <>',
        '    <button type="button">Gửi</button>',
        '    <button type="button" aria-label="Đóng" />',
        '    <button type="button"><span>{label}</span></button>',
        '    <button type="button"><img src="a.png" alt="Tải lại" /></button>',
        '    <button type="button"><Icon /></button>',
        '  </>',
        ');',
      ].join('\n'),
    });
    expect((await call('audit_wcag_buttons')).structuredContent).toMatchObject({ clean: true, scanned: 1 });
  });
});
