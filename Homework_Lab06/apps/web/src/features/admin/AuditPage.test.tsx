import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuditPage } from './AuditPage';

const fake = vi.hoisted(() => ({ user: null as { uid: string; getIdToken: () => Promise<string> } | null }));
vi.mock('../../lib/useAuthUser', () => ({ useAuthUser: () => fake.user }));

const post = { _id: 'p1', authorUid: 'a', username: 'An', caption: 'Clip handcam', mediaUrl: 'https://res.cloudinary.com/demo/x.png', createdAt: '2026-12-24T00:00:00.000Z' };
const log = { id: '1', actorUid: 'mod', action: 'verify_post', targetId: 'p1', reason: 'Đã đối chiếu nguồn', actionTimestamp: '2026-12-24T01:00:00.000Z' };
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

function mockApi(roles: string[]) {
  let verified = false;
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    if (url.endsWith('/moderation/me')) return json({ roles });
    if (url.endsWith('/moderation/logs')) return json(verified ? [log] : []);
    if (url.endsWith('/posts')) return json([verified ? { ...post, verifiedBy: 'mod' } : post]);
    if (url.endsWith('/posts/p1/verify') && init?.method === 'POST') {
      verified = true;
      return json({ log }, 201);
    }
    return json({ error: 'not found' }, 404);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('AuditPage (A2)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    fake.user = null;
  });

  it('chưa đăng nhập thì chỉ nhắc đăng nhập, không gọi API', () => {
    const fetchMock = mockApi(['moderator']);
    render(<AuditPage />);
    expect(screen.getByText(/Đăng nhập bằng tài khoản moderator/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('không phải moderator thì báo và chỉ lệnh cấp role, không tải log', async () => {
    fake.user = { uid: 'u-thuong', getIdToken: async () => 't' };
    const fetchMock = mockApi([]);
    render(<AuditPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('rbac:grant -w apps/api -- u-thuong');
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/moderation/logs'))).toBe(false);
  });

  it('moderator xác minh bài: gửi token, log hiện trong bảng, bài có nhãn đã xác minh', async () => {
    fake.user = { uid: 'mod', getIdToken: async () => 'tok' };
    const fetchMock = mockApi(['moderator']);
    render(<AuditPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Xác minh bài của An' }));
    const table = await screen.findByRole('table');
    expect(await within(table).findByText('verify_post')).toBeInTheDocument();
    expect(screen.getByText('Đã xác minh')).toBeInTheDocument();
    const verifyCall = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/verify'));
    expect(new Headers(verifyCall?.[1]?.headers).get('Authorization')).toBe('Bearer tok');
  });
});
