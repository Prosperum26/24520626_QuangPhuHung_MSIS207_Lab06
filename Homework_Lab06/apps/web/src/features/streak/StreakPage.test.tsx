import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { StreakSummary } from '../../types/streak';
import { StreakPage } from './StreakPage';

const pusher = vi.hoisted(() => ({ handler: undefined as ((data: unknown) => void) | undefined, disconnect: vi.fn() }));
vi.mock('pusher-js', () => ({
  default: class {
    subscribe = () => ({
      bind: (_event: string, handler: (data: unknown) => void) => {
        pusher.handler = handler;
      },
      unbind_all: vi.fn(),
    });
    unsubscribe = vi.fn();
    disconnect = pusher.disconnect;
  },
}));
const firebase = vi.hoisted(() => ({ auth: null as { currentUser: { getIdToken: () => Promise<string> } | null } | null }));
vi.mock('../../lib/firebase', () => firebase);

const table = ['A', 'B', 'C', 'D', 'E', 'F', 'Man Dan FC', 'H'].map((name, index) => ({ name, played: 10, points: 20 - index, goalDiff: 0, position: index + 1 }));
const summary: StreakSummary = {
  team: 'Man Dan FC',
  streak: 4,
  recent: [{ opponent: 'Hue Herons', score: '0-1', result: 'L', playedAt: '2026-12-01T00:00:00.000Z' }],
  standing: { position: 7, fromBottom: 2, delta: 0, table },
};
const hero = () => screen.findByRole('status', { name: 'Chuỗi thua hiện tại' });
const ok = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body)));

describe('StreakPage', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_PUSHER_KEY', 'key');
    firebase.auth = null;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('hiện chuỗi thua, hạng thứ 2 từ dưới lên, bảng xếp hạng và phản ứng fan', async () => {
    vi.stubGlobal('fetch', vi.fn(() => ok(summary)));
    render(<StreakPage />);
    const status = await hero();
    expect(status).toHaveTextContent(/^4\s*trận thua liên tiếp/);
    expect(status).toHaveTextContent('Hạng 7/8 (thứ 2 từ dưới lên)');
    const rows = within(screen.getByRole('table', { name: 'Bảng xếp hạng' })).getAllByRole('row');
    expect(rows).toHaveLength(9);
    expect(rows[7]).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('region', { name: 'Phản ứng fan sau trận' })).toBeInTheDocument();
  });

  it('cập nhật realtime khi Pusher gửi bản mới; bỏ qua dữ liệu sai schema', async () => {
    vi.stubGlobal('fetch', vi.fn(() => ok(summary)));
    render(<StreakPage />);
    await screen.findByText(/Hạng 7\/8/);
    act(() => pusher.handler?.({ bad: true }));
    expect(await hero()).toHaveTextContent('Hạng 7/8');
    act(() => pusher.handler?.({ ...summary, streak: 0, standing: { ...summary.standing, position: 6, fromBottom: 3, delta: 1 } }));
    expect(await hero()).toHaveTextContent('▲ lên 1 bậc');
  });

  it('chưa đăng nhập thì form báo lỗi, không gọi API ghi', async () => {
    const fetch = vi.fn(() => ok(summary));
    vi.stubGlobal('fetch', fetch);
    render(<StreakPage />);
    await userEvent.type(screen.getByLabelText('Đối thủ'), 'Hue Herons');
    await userEvent.type(screen.getByLabelText('Man Dan FC ghi'), '2');
    await userEvent.type(screen.getByLabelText('Đối thủ ghi'), '1');
    await userEvent.click(screen.getByRole('button', { name: 'Lưu kết quả' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('đăng nhập');
    expect(fetch).toHaveBeenCalledTimes(1); // chỉ GET /streak
  });

  it('đã đăng nhập: POST /matches kèm Bearer token rồi hiện kết quả mới', async () => {
    firebase.auth = { currentUser: { getIdToken: async () => 'tok' } };
    const fetch = vi.fn((_url: string, init?: RequestInit) => ok(init?.method === 'POST' ? { ...summary, streak: 0 } : summary));
    vi.stubGlobal('fetch', fetch);
    render(<StreakPage />);
    await userEvent.type(screen.getByLabelText('Đối thủ'), 'Hue Herons');
    await userEvent.type(screen.getByLabelText('Man Dan FC ghi'), '2');
    await userEvent.type(screen.getByLabelText('Đối thủ ghi'), '1');
    await userEvent.click(screen.getByRole('button', { name: 'Lưu kết quả' }));
    await vi.waitFor(async () => expect(await hero()).toHaveTextContent(/^0\s*trận thua/));
    const [, init] = fetch.mock.calls[1] ?? [];
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer tok' });
    expect(JSON.parse(String(init?.body))).toEqual({ opponent: 'Hue Herons', scoreFor: 2, scoreAgainst: 1 });
  });

  it('API lỗi thì báo bằng role="alert"', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 500 }))));
    render(<StreakPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Không tải được');
  });
});
