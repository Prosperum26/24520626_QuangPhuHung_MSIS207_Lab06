import type { McpServer } from '@modelcontextprotocol/server';
import { chromium } from 'playwright';
import { z } from 'zod';
import { ReportSchema, toReport, type Finding, type Report } from './report.js';

// Vai trò cần có tên truy cập được (WCAG 2.2 SC 4.1.2, 1.1.1, 3.3.2).
const NEEDS_NAME: Record<string, string> = {
  button: 'button-no-name',
  link: 'link-no-name',
  textbox: 'input-no-label',
  checkbox: 'input-no-label',
  combobox: 'input-no-label',
  img: 'img-no-alt',
};
// Dòng snapshot dạng `- button "Gửi"`; không có chuỗi trong nháy là không có tên.
const NODE = /^\s*- (\w+)(?: "(.*?)")?(?: \[(.*?)\])?:?\s*$/;
// Tên có `:` hoặc `#` thì YAML bọc cả dòng trong nháy đơn: `- 'heading "A: B" [level=2]'` (A3 review bắt được lỗi này).
const QUOTED = /^(\s*- )'(.*)'(:?)\s*$/;
const unquote = (text: string) => text.replace(QUOTED, (_all, head: string, body: string, colon: string) => `${head}${body.replaceAll("''", "'")}${colon}`);

export function findIssues(snapshot: string, url: string): Finding[] {
  const findings: Finding[] = [];
  let lastLevel = 0;
  snapshot.split('\n').forEach((text, index) => {
    const match = NODE.exec(unquote(text));
    if (!match) return;
    const [, role = '', name, attrs = ''] = match;
    const line = index + 1;
    const rule = NEEDS_NAME[role];
    if (rule && !name?.trim()) {
      findings.push({ rule, file: url, line, message: `${role} không có tên truy cập được`, snippet: text.trim() });
    }
    const level = Number(/level=(\d)/.exec(attrs)?.[1] ?? 0);
    if (role === 'heading' && level) {
      if (level > lastLevel + 1) {
        findings.push({ rule: 'heading-skip', file: url, line, message: `heading nhảy từ h${lastLevel} lên h${level} (SC 1.3.1)`, snippet: text.trim() });
      }
      lastLevel = level;
    }
  });
  return findings;
}

// Slide 31 dùng API accessibility snapshot cũ, đã bị gỡ khỏi Playwright 1.66: dùng `ariaSnapshot()` (Context.md §4 dòng 3).
export async function auditWcagRoute(url: string): Promise<Report> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle', timeout: 15_000 });
    const snapshot = await page.locator('body').ariaSnapshot();
    return toReport(1, findIssues(snapshot, url));
  } finally {
    await browser.close();
  }
}

export function registerWcagRouteTool(server: McpServer) {
  server.registerTool(
    'audit_wcag_route',
    {
      description: 'Inspects DOM accessibility tree snapshot for unlabeled buttons, missing labels, and broken headings.',
      // Chỉ http(s): không cho mở file:// hay giao thức khác từ máy chạy server.
      inputSchema: z.object({ url: z.url({ protocol: /^https?$/ }) }),
      outputSchema: ReportSchema,
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ url }) => {
      console.error(`[mcp] audit_wcag_route url=${url}`);
      try {
        const report = await auditWcagRoute(url);
        // Challenge C: structuredContent khớp outputSchema, stdout không lẫn log.
        return { isError: !report.clean, structuredContent: report, content: [{ type: 'text' as const, text: JSON.stringify(report) }] };
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        return { isError: true, content: [{ type: 'text' as const, text: `Audit failed: ${reason}` }] };
      }
    },
  );
}
