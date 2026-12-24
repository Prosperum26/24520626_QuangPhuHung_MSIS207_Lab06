import { startTransition, useCallback, useEffect, useRef, useState } from 'react';
import { apiUrl } from '../../lib/api';

export type StreamMode = 'naive' | 'batched';

// A4 (slide 39): đọc luồng token từ API.
// - naive: mỗi chunk mạng gọi setState ngay → mỗi chunk một lần render, main thread bận, INP xấu.
// - batched: dồn token vào buffer, mỗi frame (requestAnimationFrame) cập nhật một lần trong startTransition
//   (ưu tiên thấp, React nhường cho click/gõ phím của người dùng).
export function useTokenStream(mode: StreamMode, tokenCount = 1500) {
  const [tokens, setTokens] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'streaming' | 'done' | 'error'>('idle');
  const buffer = useRef<string[]>([]);
  const frame = useRef<number | null>(null);
  const controller = useRef<AbortController | null>(null);

  const flush = useCallback(() => {
    frame.current = null;
    const batch = buffer.current.splice(0);
    if (batch.length) startTransition(() => setTokens((prev) => [...prev, ...batch]));
  }, []);

  const push = useCallback(
    (next: string[]) => {
      if (mode === 'naive') {
        setTokens((prev) => [...prev, ...next]);
        return;
      }
      buffer.current.push(...next);
      frame.current ??= requestAnimationFrame(flush);
    },
    [mode, flush],
  );

  const start = useCallback(async () => {
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    setTokens([]);
    setStatus('streaming');
    try {
      const res = await fetch(apiUrl(`/api/v2/agent/stream?tokens=${tokenCount}`), { signal: abort.signal });
      if (!res.ok || !res.body) throw new Error(`Yêu cầu thất bại (${res.status})`);
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let rest = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const parts = (rest + value).split(' ');
        rest = parts.pop() ?? '';
        if (parts.length) push(parts.filter(Boolean));
      }
      if (rest) push([rest]);
      if (frame.current !== null) {
        cancelAnimationFrame(frame.current);
        flush();
      }
      setStatus('done');
    } catch {
      if (!abort.signal.aborted) setStatus('error');
    }
  }, [tokenCount, push, flush]);

  useEffect(
    () => () => {
      controller.current?.abort();
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );

  return { tokens, status, start };
}
