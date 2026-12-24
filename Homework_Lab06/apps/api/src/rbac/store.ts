import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

// A2: route chỉ phụ thuộc interface này, test dùng bản giả trong bộ nhớ, server dùng Prisma + PostgreSQL.
export interface AuditEntry {
  id: string;
  actorUid: string;
  action: string;
  targetId: string;
  reason: string | null;
  actionTimestamp: string;
}

export interface RbacStore {
  rolesOf(uid: string): Promise<string[]>;
  // Chỉ có ghi thêm và đọc: không có hàm sửa hay xóa log.
  appendLog(entry: { actorUid: string; action: string; targetId: string; reason?: string }): Promise<AuditEntry>;
  listLogs(limit: number): Promise<AuditEntry[]>;
}

export function createPrisma(url: string) {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}

type Row = { id: bigint; actorUid: string; action: string; targetId: string; reason: string | null; actionTimestamp: Date };
const toEntry = (row: Row): AuditEntry => ({ ...row, id: row.id.toString(), actionTimestamp: row.actionTimestamp.toISOString() });

export function prismaRbacStore(prisma: PrismaClient): RbacStore {
  return {
    async rolesOf(uid) {
      const rows = await prisma.userRole.findMany({ where: { user: { firebaseUid: uid } }, select: { role: { select: { name: true } } } });
      return rows.map((row) => row.role.name);
    },
    // Prisma gửi giá trị dưới dạng tham số ($1, $2...), không nối chuỗi SQL.
    async appendLog(entry) {
      return toEntry(await prisma.moderationLog.create({ data: entry }));
    },
    async listLogs(limit) {
      const rows = await prisma.moderationLog.findMany({ orderBy: { actionTimestamp: 'desc' }, take: limit });
      return rows.map(toEntry);
    },
  };
}

export async function grantRole(prisma: PrismaClient, uid: string, roleName: string) {
  const role = await prisma.role.findUniqueOrThrow({ where: { name: roleName } });
  const user = await prisma.user.upsert({ where: { firebaseUid: uid }, update: {}, create: { firebaseUid: uid } });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: role.id } },
    update: {},
    create: { userId: user.id, roleId: role.id },
  });
}
