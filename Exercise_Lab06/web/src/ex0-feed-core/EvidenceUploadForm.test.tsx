import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EvidenceUploadForm } from './EvidenceUploadForm';

describe('EvidenceUploadForm', () => {
  it('thiếu dữ liệu thì báo lỗi, không gửi', async () => {
    const onUpload = vi.fn();
    render(<EvidenceUploadForm onUpload={onUpload} />);
    await userEvent.click(screen.getByRole('button', { name: 'Gửi bằng chứng' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(onUpload).not.toHaveBeenCalled();
  });

  it('đủ dữ liệu thì gửi FormData native', async () => {
    const onUpload = vi.fn();
    render(<EvidenceUploadForm onUpload={onUpload} />);
    await userEvent.type(screen.getByLabelText('Mô tả'), 'Handcam ván 3');
    // FormData của jsdom không lấy được file do userEvent.upload gắn vào input; đường thật kiểm ở e2e.
    const file = new File(['x'], 'a.png', { type: 'image/png' });
    const realGet = FormData.prototype.get;
    vi.spyOn(FormData.prototype, 'get').mockImplementation(function get(this: FormData, name: string) {
      return name === 'media' ? file : realGet.call(this, name);
    });
    await userEvent.click(screen.getByRole('button', { name: 'Gửi bằng chứng' }));
    expect(onUpload).toHaveBeenCalledTimes(1);
    const data: unknown = onUpload.mock.calls[0]?.[0];
    expect(data).toBeInstanceOf(FormData);
  });
});
