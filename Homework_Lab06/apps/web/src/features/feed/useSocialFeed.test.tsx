import { act, renderHook, waitFor } from '@testing-library/react';
import type { Post } from '../../types/post';
import { listQueued } from './offlineQueue';
import { publishDraft, type Draft } from './publishDraft';
import { fakePusher } from './pusherMock';
import { anPost, posts } from './testData';
import { useSocialFeed } from './useSocialFeed';

vi.mock('pusher-js', async () => ({ default: (await import('./pusherMock')).FakePusher }));
const session = vi.hoisted(() => ({ currentUser: null as null | { uid: string; displayName: string } }));
vi.mock('../../lib/firebase', () => ({ auth: session }));
vi.mock('./publishDraft', () => ({ publishDraft: vi.fn() }));

const draft = (id: string): Draft => ({ clientRequestId: id, caption: 'Bài mới', file: new File(['x'], 'a.png', { type: 'image/png' }) });
const realFor = (id: string): Post => ({ ...anPost, _id: `real-${id}`, caption: 'Bài mới', clientRequestId: id });
const ids = (items: { post: { _id: string }; pending: boolean }[]) => items.map((i) => `${i.post._id}${i.pending ? '*' : ''}`);

// Promise điều khiển được từ test để thấy trạng thái giữa chừng.
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function setOnline(value: boolean) {
  Object.defineProperty(navigator, 'onLine', { value, configurable: true });
}

describe('useSocialFeed (HW1 + A1)', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_PUSHER_KEY', 'test-key');
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:http://localhost/x', revokeObjectURL: vi.fn() }));
    session.currentUser = { uid: 'u1', displayName: 'An' };
    setOnline(true);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.mocked(publishDraft).mockReset();
  });

  it('delta: prepend, bỏ event trùng _id và payload sai schema', () => {
    const { result } = renderHook(() => useSocialFeed(posts));
    const real = realFor('a');
    act(() => fakePusher.handler?.(real));
    act(() => fakePusher.handler?.(real));
    act(() => fakePusher.handler?.({ _id: 'hong' }));
    expect(ids(result.current.items)).toEqual(['real-a', 'p1', 'p2']);
  });

  it('useOptimistic: thẻ tạm hiện ngay, xong thì thay bằng bài thật', async () => {
    const pending = deferred<Post>();
    vi.mocked(publishDraft).mockReturnValue(pending.promise);
    const { result } = renderHook(() => useSocialFeed(posts));
    act(() => result.current.send(draft('a')));
    expect(ids(result.current.items)).toEqual(['pending-a*', 'p1', 'p2']);
    await act(async () => pending.resolve(realFor('a')));
    expect(ids(result.current.items)).toEqual(['real-a', 'p1', 'p2']);
  });

  it('Pusher tới trước khi POST trả về: không có thẻ đôi (dedupe theo clientRequestId)', async () => {
    const pending = deferred<Post>();
    vi.mocked(publishDraft).mockReturnValue(pending.promise);
    const { result } = renderHook(() => useSocialFeed(posts));
    act(() => result.current.send(draft('a')));
    act(() => fakePusher.handler?.(realFor('a')));
    expect(ids(result.current.items)).toEqual(['real-a', 'p1', 'p2']);
    await act(async () => pending.resolve(realFor('a')));
    expect(ids(result.current.items)).toEqual(['real-a', 'p1', 'p2']);
  });

  it('lỗi hoặc timeout: thẻ tạm rollback, có mục thử lại; thử lại dùng đúng clientRequestId cũ', async () => {
    const first = deferred<Post>();
    vi.mocked(publishDraft).mockReturnValueOnce(first.promise).mockResolvedValueOnce(realFor('a'));
    const { result } = renderHook(() => useSocialFeed(posts));
    act(() => result.current.send(draft('a')));
    await act(async () => first.reject(new DOMException('signal timed out', 'TimeoutError')));
    expect(ids(result.current.items)).toEqual(['p1', 'p2']);
    expect(result.current.failed).toMatchObject([{ clientRequestId: 'a', error: 'Quá thời gian chờ server' }]);

    const retry = result.current.failed[0];
    if (!retry) throw new Error('thiếu bài lỗi');
    await act(async () => result.current.send(retry));
    expect(vi.mocked(publishDraft).mock.calls.map(([d]) => d.clientRequestId)).toEqual(['a', 'a']);
    expect(ids(result.current.items)).toEqual(['real-a', 'p1', 'p2']);
    expect(result.current.failed).toEqual([]);
  });

  it('chưa đăng nhập thì báo lỗi, không gửi', () => {
    session.currentUser = null;
    const { result } = renderHook(() => useSocialFeed(posts));
    act(() => result.current.send(draft('a')));
    expect(result.current.error).toContain('đăng nhập');
    expect(publishDraft).not.toHaveBeenCalled();
  });

  it('offline: vào hàng đợi IndexedDB (Pending Sync); online lại thì gửi đúng 1 lần', async () => {
    vi.mocked(publishDraft).mockResolvedValue(realFor('off'));
    setOnline(false);
    const { result } = renderHook(() => useSocialFeed(posts));
    act(() => result.current.send(draft('off')));
    await waitFor(() => expect(result.current.queued).toBe(1));
    expect(publishDraft).not.toHaveBeenCalled();

    setOnline(true);
    await act(async () => {
      window.dispatchEvent(new Event('online'));
      window.dispatchEvent(new Event('online')); // sự kiện lặp không gửi thêm vì đã xoá khỏi hàng đợi
    });
    await waitFor(() => expect(result.current.queued).toBe(0));
    expect(publishDraft).toHaveBeenCalledTimes(1);
    expect(await listQueued()).toEqual([]);
    expect(ids(result.current.items)).toEqual(['real-off', 'p1', 'p2']);
  });

  it('unmount thì gỡ handler và unsubscribe, giữ kết nối dùng chung', () => {
    const { unmount } = renderHook(() => useSocialFeed(posts));
    unmount();
    expect(fakePusher.unbind).toHaveBeenCalledWith('inserted', expect.any(Function));
    expect(fakePusher.unsubscribe).toHaveBeenCalledWith('posts');
    expect(fakePusher.disconnect).not.toHaveBeenCalled();
  });
});
