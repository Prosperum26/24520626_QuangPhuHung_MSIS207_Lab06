import { MockLanguageModelV4 } from 'ai/test';

// Model kịch bản: chạy agent khi chưa có key Gemini (CI, demo). Ghi rõ trong report là giả lập.
const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 1, text: 1, reasoning: 0 },
};

export const callTool = (toolName: string, input: object, id = 'call-1') => ({
  content: [{ type: 'tool-call' as const, toolCallId: id, toolName, input: JSON.stringify(input) }],
  finishReason: { unified: 'tool-calls' as const, raw: undefined },
  usage,
  warnings: [],
});

export const say = (text: string) => ({
  content: [{ type: 'text' as const, text }],
  finishReason: { unified: 'stop' as const, raw: undefined },
  usage,
  warnings: [],
});

export type Step = ReturnType<typeof callTool> | ReturnType<typeof say>;

export const scriptedModel = (steps: Step[]) => new MockLanguageModelV4({ doGenerate: steps });
