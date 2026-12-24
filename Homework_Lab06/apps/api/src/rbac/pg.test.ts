import { execSync } from 'node:child_process';
import { createPrisma, grantRole, prismaRbacStore } from './store.js';

// PostgreSQL thật của compose.yaml (docker compose --profile bonus up -d), database test riêng.
// migrate deploy (không xóa dữ liệu) tự tạo database nếu chưa có và chạy migration (kèm trigger append-only).
// Log không xóa được (đúng yêu cầu) nên mỗi lần chạy dùng uid/targetId riêng thay vì dọn bảng.
const url = process.env.DATABASE_TEST_URL ?? 'postgresql://lab06:lab06local@localhost:5432/lab06_homework_test';
const prisma = createPrisma(url);
const store = prismaRbacStore(prisma);
const run = Date.now().toString(36);
const modUid = `uid-mod-${run}`;
const target = `post-${run}`;
const countLogs = () => prisma.moderationLog.count({ where: { targetId: target } });

beforeAll(() => {
  execSync('npx prisma migrate deploy', { env: { ...process.env, DATABASE_URL: url }, stdio: 'ignore' });
}, 120_000);
afterAll(() => prisma.$disconnect());

describe('A2: PostgreSQL thật qua Prisma 7', () => {
  it('cấp role moderator theo Firebase uid rồi tra lại được', async () => {
    await grantRole(prisma, modUid, 'moderator');
    await grantRole(prisma, modUid, 'moderator'); // gọi lại không lỗi, không trùng
    expect(await store.rolesOf(modUid)).toEqual(['moderator']);
    expect(await store.rolesOf(`uid-khac-${run}`)).toEqual([]);
  });

  it('insert tham số hóa: chuỗi kiểu SQL injection được lưu nguyên văn', async () => {
    const evil = "x'); DROP TABLE moderation_logs; --";
    const log = await store.appendLog({ actorUid: modUid, action: 'verify_post', targetId: target, reason: evil });
    expect(log.reason).toBe(evil);
    expect((await store.listLogs(1))[0]?.id).toBe(log.id);
    expect(await countLogs()).toBe(1);
  });

  it('append-only ở tầng database: UPDATE, DELETE, TRUNCATE đều bị trigger chặn', async () => {
    await expect(prisma.$executeRaw`UPDATE moderation_logs SET action = 'sua' WHERE target_id = ${target}`).rejects.toThrow(/append-only/);
    await expect(prisma.$executeRaw`DELETE FROM moderation_logs WHERE target_id = ${target}`).rejects.toThrow(/append-only/);
    await expect(prisma.$executeRawUnsafe('TRUNCATE moderation_logs')).rejects.toThrow(/append-only/);
    expect(await countLogs()).toBe(1);
  });

  it('có index (target_id, action_timestamp) và index role_id', async () => {
    const rows = await prisma.$queryRaw<{ indexname: string }[]>`SELECT indexname FROM pg_indexes WHERE schemaname = 'public'`;
    const names = rows.map((row) => row.indexname);
    expect(names).toEqual(expect.arrayContaining(['moderation_logs_target_id_action_timestamp_idx', 'user_roles_role_id_idx', 'users_firebase_uid_key']));
  });
});
