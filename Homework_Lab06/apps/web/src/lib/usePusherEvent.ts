import Pusher from 'pusher-js';
import { useEffect, useRef } from 'react';
import type { z } from 'zod';

// Một kết nối Pusher dùng chung cho cả app. Trước đây mỗi hook mở socket riêng và disconnect khi unmount:
// chuyển trang Hub → Streak đóng socket trước khi nó kịp mở (lỗi console "closed before the connection is established").
let shared: Pusher | null = null;
const refs = new Map<string, number>();

function client(key: string) {
  shared ??= new Pusher(key, { cluster: import.meta.env.VITE_PUSHER_CLUSTER ?? 'ap1' });
  return shared;
}

// Subscribe một event Pusher, parse bằng Zod, cleanup khi unmount. Handler mới nhất đọc qua ref
// nên effect chỉ chạy lại khi đổi channel/event.
export function usePusherEvent<T>(channelName: string, event: string, schema: z.ZodType<T>, onData: (data: T) => void) {
  const handler = useRef(onData);
  useEffect(() => {
    handler.current = onData;
  });

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    if (!key) return undefined;
    const pusher = client(key);
    const channel = pusher.subscribe(channelName);
    refs.set(channelName, (refs.get(channelName) ?? 0) + 1);
    const listener = (raw: unknown) => {
      const parsed = schema.safeParse(raw);
      if (parsed.success) handler.current(parsed.data);
    };
    channel.bind(event, listener);
    return () => {
      // Chỉ gỡ handler của mình; channel chỉ unsubscribe khi không còn component nào nghe.
      channel.unbind(event, listener);
      const left = (refs.get(channelName) ?? 1) - 1;
      if (left > 0) refs.set(channelName, left);
      else {
        refs.delete(channelName);
        pusher.unsubscribe(channelName);
      }
    };
  }, [channelName, event, schema]);
}
