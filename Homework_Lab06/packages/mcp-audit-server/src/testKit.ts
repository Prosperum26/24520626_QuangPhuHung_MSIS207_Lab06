// Dùng chung cho test: fixture tạo lúc chạy trong thư mục tạm, không commit secret giả vào repo.
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function makeProject(files: Record<string, string>) {
  const root = await mkdtemp(path.join(tmpdir(), 'lab06-mcp-'));
  for (const [name, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(root, name)), { recursive: true });
    await writeFile(path.join(root, name), text);
  }
  return root;
}

// Ghép chuỗi để chính file này không bị tool báo là lộ secret.
export const FAKE_GOOGLE_KEY = 'AI' + `za${'Q'.repeat(35)}`;
