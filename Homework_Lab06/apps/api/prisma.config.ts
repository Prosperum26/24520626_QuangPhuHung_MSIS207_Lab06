import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Prisma 7 không tự đọc .env: nạp .env ở gốc Homework (không ghi đè biến đã có, CI đặt sẵn DATABASE_URL).
if (existsSync('../../.env')) process.loadEnvFile('../../.env');

// `generate` không cần kết nối nên DATABASE_URL để rỗng được.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
