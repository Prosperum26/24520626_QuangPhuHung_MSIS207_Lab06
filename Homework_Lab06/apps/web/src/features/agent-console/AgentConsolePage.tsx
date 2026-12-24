import { useId, useState } from 'react';
import styles from './AgentConsole.module.css';
import { useTokenStream, type StreamMode } from './useTokenStream';

const MODES: { value: StreamMode; label: string }[] = [
  { value: 'batched', label: 'Gom theo frame (requestAnimationFrame + startTransition)' },
  { value: 'naive', label: 'Mỗi chunk một lần render (cách naive, để so sánh)' },
];

// A4: bảng điều khiển agent giả lập. Nút "Bấm thử" để đo độ trễ tương tác (INP) trong lúc token đang đổ về.
export function AgentConsolePage() {
  const [mode, setMode] = useState<StreamMode>('batched');
  const [clicks, setClicks] = useState(0);
  const { tokens, status, start } = useTokenStream(mode);
  const groupName = useId();

  return (
    <div className={styles.page}>
      <h2>Agent Console</h2>
      <fieldset className={styles.modes}>
        <legend>Cách render token</legend>
        {MODES.map((option) => (
          <label key={option.value}>
            <input type="radio" name={groupName} value={option.value} checked={mode === option.value} onChange={() => setMode(option.value)} />
            {option.label}
          </label>
        ))}
      </fieldset>
      <div className={styles.actions}>
        <button type="button" onClick={() => void start()} disabled={status === 'streaming'}>
          {status === 'streaming' ? 'Đang stream…' : 'Chạy stream'}
        </button>
        <button type="button" onClick={() => setClicks((n) => n + 1)}>
          Bấm thử ({clicks})
        </button>
      </div>
      <p role="status">
        {status === 'error' ? 'Không kết nối được API.' : `${tokens.length} token${status === 'done' ? ', xong' : ''}`}
      </p>
      {/* Không dùng <output> (role status = live region): đọc từng token sẽ làm phiền người dùng trình đọc màn hình. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- vùng cuộn phải focus được để cuộn bằng phím (WCAG 2.1.1, axe scrollable-region-focusable) */}
      <section className={styles.output} aria-label="Câu trả lời của agent" tabIndex={0}>
        {tokens.map((token, index) => (
          <span key={index}>{token} </span>
        ))}
      </section>
    </div>
  );
}
