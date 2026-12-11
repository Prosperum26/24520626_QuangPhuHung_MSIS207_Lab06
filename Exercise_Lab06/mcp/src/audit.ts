import { auditWcag } from './tools/auditWcag.js';
import { checkEnvLeaks } from './tools/checkEnvLeaks.js';

// Dùng lại 2 tool MCP làm gate: mỗi vi phạm một dòng "rule file:line message".
export async function audit(root: string) {
  const reports = [await checkEnvLeaks(root, '.'), await auditWcag(root, '.')];
  return reports.flatMap(({ findings }) => findings.map((f) => `${f.rule} ${f.file}:${f.line} ${f.message}`));
}
