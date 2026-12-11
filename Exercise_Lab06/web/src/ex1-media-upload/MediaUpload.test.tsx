import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MediaUpload } from './MediaUpload';
import { uploadWithProgress } from './uploadWithProgress';

const session = vi.hoisted(() => ({ currentUser: null as null | { getIdToken: () => Promise<string> } }));
vi.mock('../lib/firebase', () => ({ auth: session }));
vi.mock('./uploadWithProgress', () => ({ uploadWithProgress: vi.fn(() => Promise.resolve()) }));

const signed = { uploadUrl: 'https://api.cloudinary.com/v1_1/demo/image/upload', fields: { public_id: 'lab06-exercise/u1/a', signature: 's' } };
const post = {
  _id: 'p1',
  authorUid: 'u1',
  username: 'An',
  caption: 'Ván 3',
  mediaUrl: 'https://res.cloudinary.com/demo/a.png',
  createdAt: '2026-12-11T00:00:00.000Z',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

async function submit() {
  const file = new File(['x'], 'a.png', { type: 'image/png' });
  const realGet = FormData.prototype.get;
  vi.spyOn(FormData.prototype, 'get').mockImplementation(function get(this: FormData, name: string) {
    return name === 'media' ? file : realGet.call(this, name);
  });
  await userEvent.type(screen.getByLabelText('Mô tả'), 'Ván 3');
  await userEvent.click(screen.getByRole('button', { name: 'Gửi bằng chứng' }));
}

const signIn = () => {
  session.currentUser = { getIdToken: () => Promise.resolve('tok') };
};

describe('MediaUpload', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks(); // gỡ spy FormData.get, nếu không spy sau gọi đè spy trước
    vi.clearAllMocks();
    session.currentUser = null;
  });

  it('chưa đăng nhập thì báo, không gọi API', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(<MediaUpload onPosted={vi.fn()} />);
    await submit();
    expect(screen.getByRole('alert')).toHaveTextContent('đăng nhập');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [401, 'đăng nhập'],
    [400, '400'],
  ])('/sign trả %i thì báo lỗi và không upload', async (status, text) => {
    signIn();
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(json({ error: 'x' }, status))));
    render(<MediaUpload onPosted={vi.fn()} />);
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(text);
    expect(uploadWithProgress).not.toHaveBeenCalled();
  });

  it('thành công: sign → upload thẳng → lưu bài', async () => {
    signIn();
    const fetchMock = vi.fn((url: string) => Promise.resolve(json(url.endsWith('/sign') ? signed : post, url.endsWith('/sign') ? 200 : 201)));
    vi.stubGlobal('fetch', fetchMock);
    const onPosted = vi.fn();
    render(<MediaUpload onPosted={onPosted} />);
    await submit();
    await vi.waitFor(() => expect(onPosted).toHaveBeenCalledWith(post));
    expect(vi.mocked(uploadWithProgress).mock.calls[0]?.[0]).toBe(signed.uploadUrl);
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual(['/api/v2/media/sign', '/api/v2/posts']);
  });
});
