// Pusher giả cho test: giữ handler của event để test tự bắn.
export const fakePusher = {
  handler: undefined as ((data: unknown) => void) | undefined,
  unbind: vi.fn(),
  unsubscribe: vi.fn(),
  disconnect: vi.fn(),
};

export class FakePusher {
  subscribe() {
    return {
      bind: (_event: string, handler: (data: unknown) => void) => {
        fakePusher.handler = handler;
      },
      unbind: fakePusher.unbind,
    };
  }
  unsubscribe = fakePusher.unsubscribe;
  disconnect = fakePusher.disconnect;
}
