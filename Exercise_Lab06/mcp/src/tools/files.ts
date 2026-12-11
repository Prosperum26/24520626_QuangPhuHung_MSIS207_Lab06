import { readdir, readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';

const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'coverage', 'test-results', 'playwright-report']);
const MAX_BYTES = 1_000_000;

export const toPosix = (file: string) => file.split(path.sep).join('/');

// Chặn thoát khỏi thư mục gốc (kể cả qua "..", đường dẫn tuyệt đối hoặc symlink).
export async function resolveInside(root: string, target: string) {
  const base = await realpath(root);
  const full = await realpath(path.resolve(base, target));
  const relative = path.relative(base, full);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new Error(`"${target}" nằm ngoài thư mục gốc cho phép`);
  }
  return { base, full };
}

export async function walk(root: string, dir: string, accept: (name: string) => boolean) {
  const { base, full } = await resolveInside(root, dir);
  if (!(await stat(full)).isDirectory()) throw new Error(`"${dir}" không phải thư mục`);

  const files: { path: string; relative: string; text: string }[] = [];
  async function visit(current: string) {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const next = path.join(current, entry.name);
      if (entry.isDirectory() && !SKIP_DIRS.has(entry.name)) await visit(next);
      if (entry.isFile() && accept(entry.name) && (await stat(next)).size <= MAX_BYTES) {
        files.push({ path: next, relative: toPosix(path.relative(base, next)), text: await readFile(next, 'utf8') });
      }
    }
  }
  await visit(full);
  return files.sort((a, b) => a.relative.localeCompare(b.relative));
}
