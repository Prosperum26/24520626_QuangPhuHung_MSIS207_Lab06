import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthButton } from './AuthButton';

const fake = vi.hoisted(() => ({ user: null as { email: string } | null, signIn: vi.fn(), signOut: vi.fn() }));

vi.mock('../lib/firebase', () => ({ auth: {} }));
vi.mock('../lib/useAuthUser', () => ({ useAuthUser: () => fake.user }));
vi.mock('firebase/auth', () => ({
  GoogleAuthProvider: vi.fn(),
  signInWithPopup: fake.signIn,
  signOut: fake.signOut,
}));

afterEach(() => {
  fake.user = null;
  vi.clearAllMocks();
});

describe('AuthButton', () => {
  it('chưa đăng nhập: bấm thì mở popup Google', async () => {
    render(<AuthButton />);
    await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập bằng Google' }));
    expect(fake.signIn).toHaveBeenCalledOnce();
  });

  it('popup lỗi thì báo bằng role="alert"', async () => {
    fake.signIn.mockRejectedValueOnce(new Error('popup closed'));
    render(<AuthButton />);
    await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập bằng Google' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Không đăng nhập được');
  });

  it('đã đăng nhập: hiện email và nút đăng xuất', async () => {
    fake.user = { email: 'an@example.com' };
    render(<AuthButton />);
    expect(screen.getByText('an@example.com')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    expect(fake.signOut).toHaveBeenCalledOnce();
  });
});
