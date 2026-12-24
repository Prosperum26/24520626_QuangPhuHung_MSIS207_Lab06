import { render, screen } from '@testing-library/react';
import { FeedPage } from './FeedPage';
import { posts } from './testData';

vi.mock('pusher-js', async () => ({ default: (await import('./pusherMock')).FakePusher }));
vi.mock('../../lib/firebase', () => ({ auth: null }));

describe('FeedPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('tải feed từ API, key theo _id, không warning console', async () => {
    const error = vi.spyOn(console, 'error');
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify(posts)))));
    render(<FeedPage />);
    expect(await screen.findAllByRole('article')).toHaveLength(posts.length);
    expect(screen.getByRole('region', { name: 'Stories sự cố' })).toBeInTheDocument();
    expect(error).not.toHaveBeenCalled();
  });

  it('API lỗi thì báo bằng role="alert"', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 500 }))));
    render(<FeedPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Không tải được feed');
  });
});
