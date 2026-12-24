import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import type { Reel } from '../../types/pulse';
import { HubPage } from './HubPage';
import { ReelCard } from './ReelCard';
import { ReelsPage } from './ReelsPage';

const pusher = vi.hoisted(() => ({ handlers: new Map<string, (data: unknown) => void>() }));
vi.mock('pusher-js', () => ({
  default: class {
    subscribe = (channel: string) => ({
      bind: (event: string, handler: (data: unknown) => void) => pusher.handlers.set(`${channel}/${event}`, handler),
      unbind_all: vi.fn(),
    });
    unsubscribe = vi.fn();
    disconnect = vi.fn();
  },
}));
const firebase = vi.hoisted(() => ({ auth: null as { currentUser: { getIdToken: () => Promise<string> } | null } | null }));
vi.mock('../../lib/firebase', () => firebase);

// jsdom không có IntersectionObserver: giữ callback để test tự bắn.
const observer = { callback: undefined as IntersectionObserverCallback | undefined, disconnect: vi.fn() };
class FakeObserver {
  constructor(callback: IntersectionObserverCallback) {
    observer.callback = callback;
  }
  observe = vi.fn();
  disconnect = observer.disconnect;
}

const reel: Reel = { _id: 'r1', title: 'Handcam POV ván 1', player: 'Himass', videoUrl: '/reels/clip-1.mp4', recordedAt: '2026-09-20T12:00:00.000Z', signatures: 3 };
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  vi.stubEnv('VITE_PUSHER_KEY', 'key');
  firebase.auth = null;
  pusher.handlers.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('ReelCard', () => {
  it('vào khung thì play(), play() bị chặn không ném lỗi; unmount thì disconnect observer', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('NotAllowedError'));
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const { unmount } = render(<ReelCard reel={reel} signed={false} onSign={vi.fn()} />);
    act(() => observer.callback?.([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(play).toHaveBeenCalled();
    act(() => observer.callback?.([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(pause).toHaveBeenCalled();
    unmount();
    expect(observer.disconnect).toHaveBeenCalled();
  });
});

describe('ReelsPage', () => {
  it('chưa đăng nhập thì nhắc đăng nhập, không gọi POST', async () => {
    const fetch = vi.fn(() => json([reel]));
    vi.stubGlobal('fetch', fetch);
    render(<ReelsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Ký kháng nghị (3)' }));
    expect(screen.getByText('Đăng nhập Google để ký kháng nghị.')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('ký thành công lấy số từ server; 409 thì báo đã ký; Pusher cập nhật số', async () => {
    firebase.auth = { currentUser: { getIdToken: async () => 'tok' } };
    const fetch = vi
      .fn<(url: string, init?: RequestInit) => Promise<Response>>()
      .mockImplementationOnce(() => json([reel]))
      .mockImplementationOnce(() => json({ reelId: 'r1', signatures: 4, total: 4 }, 201))
      .mockImplementationOnce(() => json({ error: 'dup' }, 409));
    vi.stubGlobal('fetch', fetch);
    render(<ReelsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Ký kháng nghị (3)' }));
    const signed = await screen.findByRole('button', { name: 'Đã ký (4)' });
    expect(signed).toHaveAttribute('aria-pressed', 'true');
    expect(fetch.mock.calls[1]?.[1]?.headers).toMatchObject({ Authorization: 'Bearer tok' });
    await userEvent.click(signed);
    expect(await screen.findByText(/đã ký clip này rồi/)).toBeInTheDocument();
    act(() => pusher.handlers.get('petition/signed')?.({ reelId: 'r1', signatures: 9, total: 9 }));
    expect(screen.getByRole('button', { name: 'Đã ký (9)' })).toBeInTheDocument();
  });
});

describe('HubPage', () => {
  it('2 thẻ track với số liệu từ API, cập nhật live qua Pusher', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => (url.endsWith('/petition') ? json({ total: 12 }) : json({ team: 'Man Dan FC', streak: 4, recent: [], standing: { position: 7, fromBottom: 2, delta: 0, table: [] } }))),
    );
    render(
      <MemoryRouter>
        <HubPage />
      </MemoryRouter>,
    );
    const trackA = screen.getByRole('region', { name: /Track A/ });
    const trackB = screen.getByRole('region', { name: /Track B/ });
    expect(await screen.findByText('12')).toBeInTheDocument();
    expect(await screen.findByText('4')).toBeInTheDocument();
    act(() => pusher.handlers.get('petition/signed')?.({ reelId: 'r1', signatures: 13, total: 13 }));
    expect(trackA).toHaveTextContent('13');
    expect(trackB.querySelector('a')).toHaveAttribute('href', '/streak');
  });
});
