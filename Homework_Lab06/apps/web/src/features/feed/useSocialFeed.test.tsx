import { act, renderHook } from '@testing-library/react';
import { fakePusher } from './pusherMock';
import { anPost, posts } from './testData';
import { useSocialFeed } from './useSocialFeed';

vi.mock('pusher-js', async () => ({ default: (await import('./pusherMock')).FakePusher }));

const real = { ...anPost, _id: 'real-1', caption: 'Bài mới' };
const temp = { ...real, _id: 'pending-1' };
const ids = (items: { post: { _id: string }; pending: boolean }[]) => items.map((i) => `${i.post._id}${i.pending ? '*' : ''}`);

describe('useSocialFeed', () => {
  beforeEach(() => vi.stubEnv('VITE_PUSHER_KEY', 'test-key'));
  afterEach(() => vi.unstubAllEnvs());

  it('delta: prepend, bỏ event trùng _id và payload sai schema', () => {
    const { result } = renderHook(() => useSocialFeed(posts));
    act(() => fakePusher.handler?.(real));
    act(() => fakePusher.handler?.(real));
    act(() => fakePusher.handler?.({ _id: 'hong' }));
    expect(ids(result.current.items)).toEqual(['real-1', 'p1', 'p2']);
  });

  it('optimistic: thẻ tạm hiện ngay, xong thì thay bằng bài thật', () => {
    const { result } = renderHook(() => useSocialFeed(posts));
    act(() => result.current.addPending(temp));
    expect(ids(result.current.items)).toEqual(['pending-1*', 'p1', 'p2']);
    act(() => result.current.confirm('pending-1', real));
    expect(ids(result.current.items)).toEqual(['real-1', 'p1', 'p2']);
  });

  it('Challenge B: Pusher tới trước khi POST trả về thì vẫn không có thẻ đôi', () => {
    const { result } = renderHook(() => useSocialFeed(posts));
    act(() => result.current.addPending(temp));
    act(() => fakePusher.handler?.(real));
    act(() => result.current.confirm('pending-1', real));
    expect(ids(result.current.items)).toEqual(['real-1', 'p1', 'p2']);
  });

  it('lỗi thì gỡ thẻ tạm', () => {
    const { result } = renderHook(() => useSocialFeed(posts));
    act(() => result.current.addPending(temp));
    act(() => result.current.drop('pending-1'));
    expect(ids(result.current.items)).toEqual(['p1', 'p2']);
  });

  it('unmount thì dọn đủ 3 bước', () => {
    const { unmount } = renderHook(() => useSocialFeed(posts));
    unmount();
    expect(fakePusher.unbindAll).toHaveBeenCalled();
    expect(fakePusher.unsubscribe).toHaveBeenCalledWith('posts');
    expect(fakePusher.disconnect).toHaveBeenCalled();
  });
});
