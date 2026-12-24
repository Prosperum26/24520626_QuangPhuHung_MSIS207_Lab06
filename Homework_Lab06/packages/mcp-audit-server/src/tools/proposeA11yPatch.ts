import { readFile, writeFile } from 'node:fs/promises';
import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { resolveInside } from './files.js';

export const PatchInput = z.object({
  file: z.string().regex(/\.tsx$/, 'Chỉ sửa file .tsx'),
  line: z.number().int().positive(),
  // Không cho nháy, ngoặc nhọn hay ngoặc JSX để nhãn không phá cú pháp hoặc chèn code.
  ariaLabel: z.string().trim().min(1).max(80).regex(/^[^"'<>{}`\\]+$/, 'Nhãn có ký tự không cho phép'),
  apply: z.boolean().default(false),
});
export type PatchInput = z.infer<typeof PatchInput>;

export const PatchOutput = z.object({ file: z.string(), diff: z.string(), applied: z.boolean() });

// Ảnh thì thêm alt, phần tử tương tác thì thêm aria-label.
const TAG = /<(button|a|input|select|textarea|img)\b/;

export async function proposeA11yPatch(root: string, input: PatchInput) {
  const { full } = await resolveInside(root, input.file);
  const text = await readFile(full, 'utf8');
  const lines = text.split('\n');
  const before = lines[input.line - 1];
  if (before === undefined) throw new Error(`Dòng ${input.line} không tồn tại`);
  const match = TAG.exec(before);
  if (!match) throw new Error(`Dòng ${input.line} không có <button>, <a>, <input>, <select>, <textarea> hay <img>`);
  const attr = match[1] === 'img' ? 'alt' : 'aria-label';
  if (before.includes(`${attr}=`)) throw new Error(`Dòng ${input.line} đã có ${attr}`);

  const at = match.index + match[0].length;
  const after = `${before.slice(0, at)} ${attr}="${input.ariaLabel}"${before.slice(at)}`;
  const diff = [`--- a/${input.file}`, `+++ b/${input.file}`, `@@ -${input.line},1 +${input.line},1 @@`, `-${before}`, `+${after}`, ''].join('\n');

  // Mặc định chỉ trả diff; ghi file khi người duyệt cho phép (apply: true).
  if (input.apply) {
    lines[input.line - 1] = after;
    await writeFile(full, lines.join('\n'));
  }
  return { file: input.file, diff, applied: input.apply };
}

export function registerPatchTool(server: McpServer, root: string) {
  server.registerTool(
    'propose_a11y_patch',
    {
      description: '[MUTATING] Sinh unified diff thêm aria-label/alt cho phần tử ở một dòng .tsx. Chỉ ghi file khi apply: true, cần người duyệt.',
      inputSchema: PatchInput,
      outputSchema: PatchOutput,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (input) => {
      console.error(`[mcp] propose_a11y_patch file=${input.file} line=${input.line} apply=${input.apply}`);
      try {
        const result = await proposeA11yPatch(root, input);
        return { structuredContent: result, content: [{ type: 'text' as const, text: result.diff }] };
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        return { isError: true, content: [{ type: 'text' as const, text: `Patch failed: ${reason}` }] };
      }
    },
  );
}
