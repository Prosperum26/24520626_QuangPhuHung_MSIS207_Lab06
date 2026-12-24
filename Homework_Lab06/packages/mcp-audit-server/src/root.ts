import { fileURLToPath } from 'node:url';

// Mặc định là thư mục Homework_Lab06; đổi bằng MCP_ROOT để audit dự án khác.
export const ROOT = process.env.MCP_ROOT ?? fileURLToPath(new URL('../../..', import.meta.url));
