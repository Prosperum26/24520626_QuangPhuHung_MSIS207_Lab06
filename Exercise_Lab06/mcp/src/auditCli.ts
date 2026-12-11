import { audit } from './audit.js';
import { ROOT } from './root.js';

const lines = await audit(ROOT);
process.stdout.write(lines.length ? `${lines.join('\n')}\n` : 'audit: sạch\n');
process.exitCode = lines.length ? 1 : 0;
