import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { uploadWithProgress } from '../../lib/uploadWithProgress';
import { anPost } from './testData';
import { UploadComposer } from './UploadComposer';

const session = vi.hoisted(() => ({ currentUser: null as null | { uid: string; displayName: string; getIdToken: () => Promise<string> } }));
vi.mock('../../lib/firebase', () => ({ auth: session }));
vi.mock('../../lib/uploadWithProgress', () => ({ uploadWithProgress: vi.fn(() => Promise.resolve()) }));

const signed = { uploadUrl: 'https://api.cloudinary.com/v1_1/demo/image/upload', fields: { public_id: 'evidence-feed/u1/a', signature: 's' } };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

async function submit() {
  // jsdom không đưa file của userEvent.upload vào FormData nên giả FormData.get.
  const file = new File(['x'], 'a.png', { type: 'image/png' });
  const realGet = FormData.prototype.get;
  vi.spyOn(FormData.prototype, 'get').mockImplementation(function get(this: FormData, name: string) {
    return name === 'media' ? file : realGet.call(this, name);
  });
  await userEvent.type(screen.getByLabelText('Mô tả'), 'Ván 3');
  await userEvent.click(screen.getByRole('button', { name: 'Gửi bằng chứng' }));
}

const handlers = () => ({ onPending: vi.fn(), onPosted: vi.fn(), onFailed: vi.fn() });
const signIn = () => {
  session.currentUser = { uid: 'u1', displayName: 'An', getIdToken: () => Promise.resolve('tok') };
};

describe('UploadComposer', () => {
  beforeEach(() => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:http://localhost/x', revokeObjectURL: vi.fn() }));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.clearAllMocks();
    session.currentUser = null;
  });

  it('chưa đăng nhập thì báo, không tạo thẻ tạm, không gọi API', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const h = handlers();
    render(<UploadComposer {...h} />);
    await submit();
    expect(screen.getByRole('alert')).toHaveTextContent('đăng nhập');
    expect(h.onPending).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('thành công: thẻ tạm → sign → upload thẳng → thay bằng bài thật', async () => {
    signIn();
    const fetchMock = vi.fn((url: string) => Promise.resolve(url.endsWith('/sign') ? json(signed) : json(anPost, 201)));
    vi.stubGlobal('fetch', fetchMock);
    const h = handlers();
    render(<UploadComposer {...h} />);
    await submit();
    await vi.waitFor(() => expect(h.onPosted).toHaveBeenCalled());
    const temp = h.onPending.mock.calls[0]?.[0];
    expect(temp).toMatchObject({ caption: 'Ván 3', username: 'An', mediaUrl: 'blob:http://localhost/x' });
    expect(h.onPosted).toHaveBeenCalledWith(temp._id, anPost);
    expect(vi.mocked(uploadWithProgress).mock.calls[0]?.[0]).toBe(signed.uploadUrl);
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual([expect.stringMatching(/\/api\/v2\/media\/sign$/), expect.stringMatching(/\/api\/v2\/posts$/)]);
  });

  it.each([
    [401, 'đăng nhập'],
    [400, '400'],
  ])('/sign trả %i: gỡ thẻ tạm, báo lỗi, không upload', async (status, text) => {
    signIn();
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(json({ error: 'x' }, status))));
    const h = handlers();
    render(<UploadComposer {...h} />);
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(text);
    expect(h.onFailed).toHaveBeenCalledWith(h.onPending.mock.calls[0]?.[0]._id);
    expect(uploadWithProgress).not.toHaveBeenCalled();
  });
});
