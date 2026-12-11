import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { AuthDialog } from './AuthDialog';

vi.mock('../lib/firebase', () => ({ auth: {} }));
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn(() => vi.fn()),
  signInWithEmailAndPassword: vi.fn(() => Promise.resolve()),
  createUserWithEmailAndPassword: vi.fn(() => Promise.resolve()),
  signOut: vi.fn(),
}));

const open = () => userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Gửi' }));

describe('AuthDialog', () => {
  it('submit rỗng báo lỗi bằng role=alert và không gọi Firebase', async () => {
    render(<AuthDialog />);
    await open();
    await submit();
    expect(screen.getByRole('alert')).toHaveTextContent('Email');
    expect(signInWithEmailAndPassword).not.toHaveBeenCalled();
  });

  it('dữ liệu đúng thì đăng nhập; input gắn đúng label', async () => {
    render(<AuthDialog />);
    await open();
    await userEvent.type(screen.getByLabelText('Email'), 'an@uit.edu.vn');
    await userEvent.type(screen.getByLabelText('Mật khẩu'), '123456');
    await submit();
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith({}, 'an@uit.edu.vn', '123456');
  });
});
