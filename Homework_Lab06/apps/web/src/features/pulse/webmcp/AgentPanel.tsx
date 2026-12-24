import { useState, useSyncExternalStore } from 'react';
import type { ToolInfo } from './modelContext';

const EMPTY: ToolInfo[] = [];
const noopSubscribe = () => () => {};

// Bảng demo: thấy đúng danh sách tool agent thấy, và gọi thử như một agent trong trình duyệt.
export function AgentPanel({ firstReelId }: { firstReelId: string | undefined }) {
  const modelContext = navigator.modelContext;
  const tools = useSyncExternalStore(modelContext?.subscribe ?? noopSubscribe, () => modelContext?.listTools() ?? EMPTY);
  const [log, setLog] = useState<string[]>([]);

  async function run(name: string) {
    if (!modelContext) return;
    const args = name === 'sign_petition' ? { reelId: firstReelId } : {};
    try {
      const result = await modelContext.callTool(name, args);
      setLog((prev) => [`${name}: ${JSON.stringify(result)}`, ...prev]);
    } catch (err) {
      setLog((prev) => [`${name}: lỗi, ${err instanceof Error ? err.message : String(err)}`, ...prev]);
    }
  }

  if (!modelContext) return null;
  return (
    <section aria-labelledby="agent-title">
      <h3 id="agent-title">WebMCP tools (navigator.modelContext)</h3>
      <ul>
        {tools.map((tool) => (
          <li key={tool.name}>
            <code>{tool.name}</code> ({tool.readOnlyHint ? 'chỉ đọc' : 'ghi, cần xác nhận'}){' '}
            <button type="button" onClick={() => void run(tool.name)} disabled={tool.name === 'sign_petition' && !firstReelId}>
              Gọi {tool.name}
            </button>
          </li>
        ))}
      </ul>
      <ol aria-label="Nhật ký gọi tool" aria-live="polite">
        {log.map((line, index) => (
          <li key={log.length - index}>{line}</li>
        ))}
      </ol>
    </section>
  );
}
