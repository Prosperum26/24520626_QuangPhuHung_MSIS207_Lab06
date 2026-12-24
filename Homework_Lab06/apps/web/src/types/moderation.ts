import { z } from 'zod';

// A2: dữ liệu từ /api/v2/moderation (PostgreSQL qua Prisma).
export const AuditEntrySchema = z.object({
  id: z.string(),
  actorUid: z.string(),
  action: z.string(),
  targetId: z.string(),
  reason: z.string().nullable(),
  actionTimestamp: z.iso.datetime(),
});
export type AuditEntry = z.infer<typeof AuditEntrySchema>;

export const MeSchema = z.object({ roles: z.array(z.string()) });
