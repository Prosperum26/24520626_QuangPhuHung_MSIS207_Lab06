import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReelsPage } from '../ReelsPage';
import { createModelContext } from './modelContext';

vi.mock('pusher-js', () => ({ default: vi.fn() })); // VITE_PUSHER_KEY rỗng nên không được gọi
const firebase = vi.hoisted(() => ({ auth: { currentUser: { getIdToken: async () => 'tok' } } }));
vi.mock('../../../lib/firebase', () => firebase);

const reelId = 'a'.repeat(24);
const reel = { _id: reelId, title: 'Clip', player: 'Himass', videoUrl: '/reels/clip-1.mp4', recordedAt: '2026-09-20T12:00:00.000Z', signatures: 0 };
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

beforeAll(() => {
  // jsdom chưa có showModal/close cho <dialog>.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
});
beforeEach(() => {
  Object.defineProperty(navigator, 'modelContext', { value: createModelContext(), configurable: true });
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} });
  vi.stubEnv('VITE_PUSHER_KEY', ''); // không mở Pusher trong test này
});
afterEach(() => {
  cleanup(); // gỡ component trước khi bỏ stub IntersectionObserver
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const isPost = (call: unknown[]) => (call[1] as RequestInit | undefined)?.method === 'POST';

describe('WebMCP trên /pulse/reels', () => {
  it('đăng ký 2 tool, schema sinh từ Zod; unmount thì gỡ', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json([reel])));
    const { unmount } = render(<ReelsPage />);
    const tools = navigator.modelContext?.listTools() ?? [];
    expect(tools.map((t) => [t.name, t.readOnlyHint])).toEqual([
      ['get_pulse_stats', true],
      ['sign_petition', false],
    ]);
    expect(tools[1]?.inputSchema).toMatchObject({ type: 'object', required: ['reelId'] });
    unmount();
    expect(navigator.modelContext?.listTools()).toEqual([]);
  });

  it('sign_petition: huỷ ở hộp thoại thì KHÔNG gọi API ghi', async () => {
    const fetch = vi.fn(() => json([reel]));
    vi.stubGlobal('fetch', fetch);
    render(<ReelsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Gọi sign_petition' }));
    const dialog = await screen.findByRole('dialog', { name: 'Xác nhận thao tác của agent' });
    expect(dialog).toHaveTextContent(reelId);
    expect(screen.getByRole('button', { name: 'Huỷ' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Huỷ' }));
    expect(await screen.findByText(/sign_petition: lỗi, Người dùng đã huỷ/)).toBeInTheDocument();
    expect(fetch.mock.calls.some(isPost)).toBe(false);
  });

  it('sign_petition: đồng ý thì mới POST kèm Bearer token', async () => {
    const fetch = vi.fn((_url: string, init?: RequestInit) => (init?.method === 'POST' ? json({ reelId, signatures: 1, total: 1 }, 201) : json([reel])));
    vi.stubGlobal('fetch', fetch);
    render(<ReelsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Gọi sign_petition' }));
    expect(fetch.mock.calls.some(isPost)).toBe(false); // chưa đồng ý thì chưa gửi
    await userEvent.click(await screen.findByRole('button', { name: 'Đồng ý' }));
    await waitFor(() => expect(fetch.mock.calls.some(isPost)).toBe(true));
    expect(await screen.findByText(`sign_petition: {"reelId":"${reelId}","signed":true}`)).toBeInTheDocument();
  });

  it('input sai schema thì từ chối trước khi hỏi người dùng', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json([reel])));
    render(<ReelsPage />);
    await screen.findByRole('button', { name: 'Gọi sign_petition' });
    await expect(navigator.modelContext?.callTool('sign_petition', { reelId: '../x' })).rejects.toThrow(/ObjectId/);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
