import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { uploadWithProgress } from '../../lib/uploadWithProgress';
import { publishDraft } from './publishDraft';
import { anPost } from './testData';
import { UploadComposer } from './UploadComposer';

const session = vi.hoisted(() => ({ currentUser: null as null | { uid: string; getIdToken: () => Promise<string> } }));
vi.mock('../../lib/firebase', () => ({ auth: session }));
vi.mock('../../lib/uploadWithProgress', () => ({ uploadWithProgress: vi.fn(() => Promise.resolve()) }));

const signed = { uploadUrl: 'https://api.cloudinary.com/v1_1/demo/image/upload', fields: { public_id: 'evidence-feed/u1/a', signature: 's' } };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const file = new File(['x'], 'a.png', { type: 'image/png' });
const draft = { clientRequestId: '6f1c1d9e-2a4b-4c3d-8e5f-0a1b2c3d4e5f', caption: 'Ván 3', file };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  session.currentUser = null;
});

describe('UploadComposer', () => {
  it('tạo Draft với clientRequestId UUID mới mỗi lần gửi', async () => {
    // jsdom không đưa file của userEvent.upload vào FormData nên giả FormData.get.
    const realGet = FormData.prototype.get;
    vi.spyOn(FormData.prototype, 'get').mockImplementation(function get(this: FormData, name: string) {
      return name === 'media' ? file : realGet.call(this, name);
    });
    const onSend = vi.fn();
    render(<UploadComposer onSend={onSend} progress={null} error="" />);
    await userEvent.type(screen.getByLabelText('Mô tả'), 'Ván 3');
    await userEvent.click(screen.getByRole('button', { name: 'Gửi bằng chứng' }));
    await userEvent.type(screen.getByLabelText('Mô tả'), 'Ván 4');
    await userEvent.click(screen.getByRole('button', { name: 'Gửi bằng chứng' }));
    const [first, second] = onSend.mock.calls.map(([d]) => d);
    expect(first).toMatchObject({ caption: 'Ván 3', file, clientRequestId: expect.stringMatching(/^[0-9a-f-]{36}$/) });
    expect(second.clientRequestId).not.toBe(first.clientRequestId);
  });

  it('hiện progress và lỗi', () => {
    render(<UploadComposer onSend={vi.fn()} progress={40} error="Lỗi mạng" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '40');
    expect(screen.getByRole('alert')).toHaveTextContent('Lỗi mạng');
  });
});

describe('publishDraft', () => {
  it('chưa đăng nhập thì ném lỗi, không gọi API', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(publishDraft(draft, vi.fn())).rejects.toThrow('đăng nhập');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sign → upload thẳng Cloudinary → POST /posts kèm clientRequestId và signal timeout', async () => {
    session.currentUser = { uid: 'u1', getIdToken: () => Promise.resolve('tok') };
    const fetchMock = vi.fn((url: string, _init?: RequestInit) => Promise.resolve(url.endsWith('/sign') ? json(signed) : json(anPost, 201)));
    vi.stubGlobal('fetch', fetchMock);
    expect(await publishDraft(draft, vi.fn())).toEqual(anPost);
    expect(vi.mocked(uploadWithProgress).mock.calls[0]?.[0]).toBe(signed.uploadUrl);
    const [url, init] = fetchMock.mock.calls[1] ?? [];
    expect(url).toMatch(/\/api\/v2\/posts$/);
    expect(JSON.parse(String(init?.body))).toEqual({ caption: 'Ván 3', publicId: signed.fields.public_id, clientRequestId: draft.clientRequestId });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('/sign trả 401 thì ném lỗi và không upload', async () => {
    session.currentUser = { uid: 'u1', getIdToken: () => Promise.resolve('tok') };
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(json({ error: 'x' }, 401))));
    await expect(publishDraft(draft, vi.fn())).rejects.toThrow('đăng nhập');
    expect(uploadWithProgress).not.toHaveBeenCalled();
  });
});
