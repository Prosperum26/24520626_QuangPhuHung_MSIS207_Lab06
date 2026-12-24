import { z } from 'zod';

// Khớp với summarize() ở apps/api/src/streak/compute.ts.
export const StreakSummarySchema = z.object({
  team: z.string(),
  streak: z.number().int().min(0),
  recent: z.array(
    z.object({
      opponent: z.string(),
      score: z.string(),
      result: z.enum(['W', 'D', 'L']),
      playedAt: z.iso.datetime(),
    }),
  ),
  standing: z.object({
    position: z.number().int(),
    fromBottom: z.number().int(),
    delta: z.number().int(),
    table: z.array(
      z.object({ name: z.string(), played: z.number().int(), points: z.number().int(), goalDiff: z.number().int(), position: z.number().int() }),
    ),
  }),
});

export type StreakSummary = z.infer<typeof StreakSummarySchema>;

export const MatchInputSchema = z.object({
  opponent: z.string().trim().min(1, 'Nhập tên đối thủ').max(60),
  scoreFor: z.coerce.number().int('Tỉ số là số nguyên').min(0, 'Tỉ số ≥ 0').max(30),
  scoreAgainst: z.coerce.number().int('Tỉ số là số nguyên').min(0, 'Tỉ số ≥ 0').max(30),
});
export type MatchInput = z.infer<typeof MatchInputSchema>;
