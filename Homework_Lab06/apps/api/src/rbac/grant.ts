// A2: cấp role cho một Firebase uid (vd. chính mình để thử /admin/audit).
// Dùng: npm run rbac:grant -w apps/api -- <firebase-uid> [moderator|admin]
import { createPrisma, grantRole } from './store.js';

const [uid, role = 'moderator'] = process.argv.slice(2);
if (!uid || !process.env.DATABASE_URL) {
  console.error('Cần <firebase-uid> và DATABASE_URL trong .env');
  process.exit(1);
}
const prisma = createPrisma(process.env.DATABASE_URL);
await grantRole(prisma, uid, role);
console.error(`Đã cấp role ${role} cho ${uid}`);
await prisma.$disconnect();
