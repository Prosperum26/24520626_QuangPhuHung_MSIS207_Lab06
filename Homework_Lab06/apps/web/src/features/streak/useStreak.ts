import { useEffect, useState } from 'react';
import { getStreak } from '../../lib/api';
import { usePusherEvent } from '../../lib/usePusherEvent';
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

  usePusherEvent('streak', 'updated', StreakSummarySchema, setSummary);

  return { summary, error, setSummary };
}
