// A3-02: bot review cho PR. Mở MCP server HTTP (127.0.0.1, cổng ngẫu nhiên), gọi tool qua Streamable HTTP như một
// client thật, gom kết quả thành bảng Markdown để workflow comment lên PR.
// Slide dùng Gemini để viết nhận xét; không có key nên phần tóm tắt dùng template cố định (ghi rõ trong report).
// Dùng: npm run review -w packages/mcp-audit-server -- <baseUrl web đã build> [file output]
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { writeFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { startHttpServer } from './http.js';
import type { Report } from './tools/report.js';

const base = process.argv[2] ?? 'http://127.0.0.1:4173';
const output = process.argv[3] ?? 'review.md';
const ROUTES = ['/', '/feed', '/streak', '/pulse/reels', '/agent-console'];

const origin = 'http://127.0.0.1';
const server = await startHttpServer({ port: 0, allowedOrigins: [origin] });
const { port } = server.address() as AddressInfo;
const client = new Client({ name: 'pr-review', version: '1.0.0' });
await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`)));

async function call(name: string, args: Record<string, unknown>) {
  const result = await client.callTool({ name, arguments: args });
  // Tool báo isError khi có finding nhưng vẫn kèm structuredContent; chỉ thiếu nó mới là lỗi chạy tool.
  if (result.structuredContent) return result.structuredContent as Report;
  return { clean: false, scanned: 0, findings: [{ rule: 'tool-error', file: String(args.url ?? args.dir), line: 0, message: JSON.stringify(result.content).slice(0, 200) }] } satisfies Report;
}

const rows: string[] = [];
let total = 0;
for (const route of ROUTES) {
  const report = await call('audit_wcag_route', { url: `${base}${route}` });
  total += report.findings.length;
  rows.push(`| \`audit_wcag_route\` | \`${route}\` | ${report.clean ? '✅' : '❌'} | ${report.findings.map((f) => `${f.rule}: ${f.message}`).join('<br>') || '–'} |`);
}
for (const dir of ['apps', 'packages']) {
  const report = await call('scan_env_secrets', { dir });
  total += report.findings.length;
  // Chỉ in file + dòng, không bao giờ in giá trị secret.
  rows.push(`| \`scan_env_secrets\` | \`${dir}/\` (${report.scanned} file) | ${report.clean ? '✅' : '❌'} | ${report.findings.map((f) => `${f.rule} @ ${f.file}:${f.line}`).join('<br>') || '–'} |`);
}
await client.close();
server.close();

const summary =
  total === 0
    ? 'Không phát hiện vấn đề a11y hay secret trên các route chính. PR có thể review tiếp phần logic.'
    : `Phát hiện **${total}** vấn đề. Xem bảng, sửa rồi push lại; bot sẽ chạy lại trên commit mới.`;
const markdown = [
  '<!-- mcp-pr-review -->',
  '## 🤖 MCP PR review (A3)',
  '',
  summary,
  '',
  '| Tool | Đối tượng | Kết quả | Chi tiết |',
  '|---|---|---|---|',
  ...rows,
  '',
  `<sub>MCP server \`mcp-audit-server\` qua Streamable HTTP (127.0.0.1), tóm tắt bằng template (không dùng LLM).</sub>`,
].join('\n');
await writeFile(output, `${markdown}\n`);
process.stdout.write(`${markdown}\n`);
process.exitCode = total === 0 ? 0 : 1;
