import { z } from 'zod';

// Khớp apps/api/src/models/Reel.ts và routes/reels.ts.
export const ReelSchema = z.object({
  _id: z.string(),
  title: z.string(),
  player: z.string(),
  videoUrl: z.string(),
  recordedAt: z.iso.datetime(),
  signatures: z.number().int().min(0),
});
export type Reel = z.infer<typeof ReelSchema>;

export const SignedSchema = z.object({ reelId: z.string(), signatures: z.number().int(), total: z.number().int() });
export type Signed = z.infer<typeof SignedSchema>;

export const PetitionSchema = z.object({ total: z.number().int().min(0) });
