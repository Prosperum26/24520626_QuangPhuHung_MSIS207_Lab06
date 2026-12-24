import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import type { McpServer } from '@modelcontextprotocol/server';
import { walk } from './files.js';
import { registerScanTool, toReport, type Finding } from './report.js';

const SECRET_RULES = [
  { rule: 'private-key', pattern: /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/g },
  { rule: 'google-api-key', pattern: /AIza[0-9A-Za-z_-]{35}/g },
  { rule: 'google-oauth-token', pattern: /ya29\.[0-9A-Za-z_-]{20,}/g },
  { rule: 'provider-token', pattern: /\b(?:sk-|ghp_)[0-9A-Za-z_-]{20,}/g },
  { rule: 'heroku-url', pattern: /https?:\/\/[0-9a-z-]+\.herokuapp\.com/g },
  { rule: 'hardcoded-secret', pattern: /(?:secret|api_?key|password|token)\w*['"]?\s*[:=]\s*['"][^'"\s]{12,}['"]/gi },
];
const ENV_VALUE = /^[A-Z0-9_]*(?:SECRET|KEY|TOKEN|PASSWORD)[A-Z0-9_]*=\S{8,}/m;
const TEXT_FILE = /(?:^\.env.*|\.(?:[cm]?[jt]sx?|json|ya?ml|md|txt|html|css|pem|key))$/;

export function redact(text: string) {
  return SECRET_RULES.reduce((result, { pattern }) => result.replace(pattern, '[REDACTED]'), text);
}

async function isGitIgnored(file: string) {
  try {
    await promisify(execFile)('git', ['check-ignore', '-q', path.basename(file)], { cwd: path.dirname(file) });
    return true;
  } catch {
    return false;
  }
}

export async function scanEnvSecrets(root: string, dir: string) {
  const files = await walk(root, dir, (name) => TEXT_FILE.test(name) && name !== 'package-lock.json');
  const findings: Finding[] = [];

  for (const file of files) {
    const isEnv = path.basename(file.path).startsWith('.env');
    if (isEnv) {
      if (await isGitIgnored(file.path)) continue;
      if (ENV_VALUE.test(file.text)) {
        findings.push({ rule: 'env-not-ignored', file: file.relative, line: 1, message: 'File .env có giá trị thật nhưng chưa được gitignore' });
      }
    }
    file.text.split('\n').forEach((text, index) => {
      for (const { rule, pattern } of SECRET_RULES) {
        // match() với cờ g không giữ lastIndex giữa các dòng như test().
        if (text.match(pattern)) {
          findings.push({ rule, file: file.relative, line: index + 1, message: 'Nghi lộ secret (không in giá trị)' });
        }
      }
    });
  }
  return toReport(files.length, findings);
}

export function registerSecretsTool(server: McpServer, root: string) {
  registerScanTool(server, 'scan_env_secrets', 'Quét secret hardcode, private key, URL Heroku và file .env chưa gitignore', (dir) =>
    scanEnvSecrets(root, dir),
  );
}
