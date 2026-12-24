import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

export const FindingSchema = z.object({
  rule: z.string(),
  file: z.string(),
  line: z.number().int(),
  message: z.string(),
  snippet: z.string().optional(),
});
export const ReportSchema = z.object({
  clean: z.boolean(),
  scanned: z.number().int(),
  findings: z.array(FindingSchema),
});
export type Finding = z.infer<typeof FindingSchema>;
export type Report = z.infer<typeof ReportSchema>;

export const toReport = (scanned: number, findings: Finding[]): Report => ({
  clean: findings.length === 0,
  scanned,
  findings,
});

export function registerScanTool(
  server: McpServer,
  name: string,
  description: string,
  scan: (dir: string) => Promise<Report>,
) {
  server.registerTool(
    name,
    {
      description,
      inputSchema: z.object({ dir: z.string().describe('Thư mục cần quét, tương đối so với thư mục gốc') }),
      outputSchema: ReportSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ dir }) => {
      console.error(`[mcp] ${name} dir=${dir}`);
      try {
        const report = await scan(dir);
        // Slide 17: có vi phạm thì isError: true, vẫn kèm structuredContent.
        return {
          isError: !report.clean,
          structuredContent: report,
          content: [{ type: 'text' as const, text: JSON.stringify(report) }],
        };
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        return { isError: true, content: [{ type: 'text' as const, text: `Scan failed: ${reason}` }] };
      }
    },
  );
}
