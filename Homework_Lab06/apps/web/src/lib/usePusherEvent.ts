import Pusher from 'pusher-js';
import { useEffect, useRef } from 'react';
import type { z } from 'zod';

// Subscribe một event Pusher, parse bằng Zod, cleanup khi unmount. Handler mới nhất đọc qua ref
// nên effect chỉ chạy lại khi đổi channel/event (không mở socket mới mỗi lần render).
export function usePusherEvent<T>(channelName: string, event: string, schema: z.ZodType<T>, onData: (data: T) => void) {
  const handler = useRef(onData);
  useEffect(() => {
    handler.current = onData;
  });

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    if (!key) return undefined;
    const pusher = new Pusher(key, { cluster: import.meta.env.VITE_PUSHER_CLUSTER ?? 'ap1' });
    const channel = pusher.subscribe(channelName);
    channel.bind(event, (raw: unknown) => {
      const parsed = schema.safeParse(raw);
      if (parsed.success) handler.current(parsed.data);
    });
    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [channelName, event, schema]);
}
