import Pusher from 'pusher-js';
import { useEffect, useState } from 'react';
import { getStreak } from '../../lib/api';
import { StreakSummarySchema, type StreakSummary } from '../../types/streak';

// Tải tóm tắt một lần, sau đó nhận bản mới qua Pusher `streak` / `updated` (slide 21).
export function useStreak() {
  const [summary, setSummary] = useState<StreakSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getStreak(controller.signal)
      .then(setSummary)
      .catch(() => {
        if (!controller.signal.aborted) setError('Không tải được dữ liệu trận đấu. API đã chạy chưa?');
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    if (!key) return undefined;
    const pusher = new Pusher(key, { cluster: import.meta.env.VITE_PUSHER_CLUSTER ?? 'ap1' });
    const channel = pusher.subscribe('streak');
    channel.bind('updated', (raw: unknown) => {
      const parsed = StreakSummarySchema.safeParse(raw);
      if (parsed.success) setSummary(parsed.data);
    });
    return () => {
      channel.unbind_all();
      pusher.unsubscribe('streak');
      pusher.disconnect();
    };
  }, []);

  return { summary, error, setSummary };
}
