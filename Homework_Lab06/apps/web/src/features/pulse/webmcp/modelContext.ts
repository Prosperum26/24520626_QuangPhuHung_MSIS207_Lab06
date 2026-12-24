import { requestConsent } from './consentBridge';

// Shim cho W3C WebMCP `navigator.modelContext` (port từ Lab05 sang TS).
// Chưa trình duyệt nào có sẵn API này: report ghi rõ là giả lập.
export interface ToolClient {
  requestUserInteraction: (options: { reason: string }) => Promise<true>;
}

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  readOnlyHint: boolean;
  execute: (args: unknown, client: ToolClient) => Promise<unknown>;
}

export type ToolInfo = Omit<ToolDefinition, 'execute'>;

export interface ModelContext {
  registerTool: (tool: ToolDefinition) => void;
  unregisterTool: (name: string) => void;
  // Phần thêm cho trang demo: liệt kê và gọi tool như agent.
  listTools: () => ToolInfo[];
  callTool: (name: string, args: unknown) => Promise<unknown>;
  subscribe: (listener: () => void) => () => void;
}

declare global {
  interface Navigator {
    modelContext?: ModelContext;
  }
}

export function createModelContext(): ModelContext {
  const tools = new Map<string, ToolDefinition>();
  const listeners = new Set<() => void>();
  // Giữ cùng một mảng tới khi danh sách đổi, để dùng được với useSyncExternalStore.
  let snapshot: ToolInfo[] = [];
  const notify = () => {
    snapshot = [...tools.values()].map(({ name, description, inputSchema, readOnlyHint }) => ({ name, description, inputSchema, readOnlyHint }));
    listeners.forEach((listener) => listener());
  };

  return {
    registerTool(tool) {
      if (tools.has(tool.name)) throw new Error(`Tool đã đăng ký: ${tool.name}`);
      tools.set(tool.name, tool);
      notify();
    },
    unregisterTool(name) {
      if (tools.delete(name)) notify();
    },
    listTools: () => snapshot,
    async callTool(name, args) {
      const tool = tools.get(name);
      if (!tool) throw new Error(`Không có tool: ${name}`);
      return tool.execute(args, { requestUserInteraction: ({ reason }) => requestConsent({ tool: name, args, reason }) });
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

// Có bản thật thì giữ nguyên, chưa có thì cài shim.
export function installModelContextShim() {
  if (!navigator.modelContext) {
    Object.defineProperty(navigator, 'modelContext', { value: createModelContext(), configurable: true });
  }
  return navigator.modelContext;
}
