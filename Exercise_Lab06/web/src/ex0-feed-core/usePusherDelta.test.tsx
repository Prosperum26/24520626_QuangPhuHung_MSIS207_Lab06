import { act, renderHook } from '@testing-library/react';
import { samplePosts } from './sample';
import { usePusherDelta } from './usePusherDelta';

const fake = vi.hoisted(() => ({
  handler: undefined as ((data: unknown) => void) | undefined,
  unbindAll: vi.fn(),
  unsubscribe: vi.fn(),
  disconnect: vi.fn(),
}));

vi.mock('pusher-js', () => ({
  default: class {
    subscribe() {
      return {
        bind: (_event: string, handler: (data: unknown) => void) => {
          fake.handler = handler;
        },
        unbind_all: fake.unbindAll,
      };
    }
    unsubscribe = fake.unsubscribe;
    disconnect = fake.disconnect;
  },
}));

const incoming = { ...samplePosts[0], _id: 'moi', caption: 'Bài mới' };

describe('usePusherDelta', () => {
  beforeEach(() => vi.stubEnv('VITE_PUSHER_KEY', 'test-key'));
  afterEach(() => vi.unstubAllEnvs());

  it('prepend bài mới, bỏ event trùng _id và payload sai schema', () => {
    const { result } = renderHook(() => usePusherDelta(samplePosts));
    act(() => fake.handler?.(incoming));
    act(() => fake.handler?.(incoming));
    act(() => fake.handler?.({ _id: 'hong' }));
    expect(result.current.posts).toHaveLength(samplePosts.length + 1);
    expect(result.current.posts[0]?._id).toBe('moi');
  });

  it('unmount thì dọn đủ 3 bước', () => {
    const { unmount } = renderHook(() => usePusherDelta(samplePosts));
    unmount();
    expect(fake.unbindAll).toHaveBeenCalled();
    expect(fake.unsubscribe).toHaveBeenCalledWith('posts');
    expect(fake.disconnect).toHaveBeenCalled();
  });
});
