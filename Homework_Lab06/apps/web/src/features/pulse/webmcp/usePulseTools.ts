import { useEffect, useRef } from 'react';
import { z } from 'zod';
import { getPetition, getStreak } from '../../../lib/api';

export const SignInput = z.strictObject({
  reelId: z.string().regex(/^[a-f0-9]{24}$/i, 'reelId là ObjectId 24 ký tự hex').describe('Id của reel, lấy từ GET /api/v2/reels'),
});
const StatsInput = z.strictObject({});

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input ?? {});
  if (!result.success) throw new Error(z.prettifyError(result.error));
  return result.data;
}

const NAMES = ['get_pulse_stats', 'sign_petition'];

// Capstone M3 (slide 42): 2 tool WebMCP. Đọc thì tự chạy; ghi thì phải requestUserInteraction() trước khi gọi mạng.
// Đăng ký một lần (deps []), hàm ký mới nhất đọc qua ref.
export function usePulseTools(sign: (reelId: string) => Promise<boolean>) {
  const signRef = useRef(sign);
  useEffect(() => {
    signRef.current = sign;
  });

  useEffect(() => {
    const modelContext = navigator.modelContext;
    if (!modelContext) return undefined;

    modelContext.registerTool({
      name: 'get_pulse_stats',
      description: 'Read-only. Total appeal signatures (Track A) and Man Dan FC losing streak + standing (Track B).',
      inputSchema: z.toJSONSchema(StatsInput),
      readOnlyHint: true,
      execute: async (args) => {
        parseOrThrow(StatsInput, args);
        const [petition, streak] = await Promise.all([getPetition(), getStreak()]);
        return { signatures: petition.total, losingStreak: streak.streak, position: streak.standing.position, fromBottom: streak.standing.fromBottom };
      },
    });

    modelContext.registerTool({
      name: 'sign_petition',
      description: 'Sign the #JusticeForHimassTanVuu appeal for one reel as the signed-in user. Requires human consent first; one signature per user per reel.',
      inputSchema: z.toJSONSchema(SignInput),
      readOnlyHint: false,
      execute: async (args, client) => {
        const { reelId } = parseOrThrow(SignInput, args);
        await client.requestUserInteraction({ reason: 'Ký kháng nghị cho clip này bằng tài khoản Google của bạn.' });
        return { reelId, signed: await signRef.current(reelId) };
      },
    });

    return () => NAMES.forEach((name) => modelContext.unregisterTool(name));
  }, []);
}
