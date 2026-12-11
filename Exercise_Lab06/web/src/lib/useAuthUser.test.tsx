import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { onAuthStateChanged } from 'firebase/auth';
import { useState } from 'react';
import { useAuthUser } from './useAuthUser';

vi.mock('./firebase', () => ({ auth: {} }));
vi.mock('firebase/auth', () => ({ onAuthStateChanged: vi.fn(() => vi.fn()) }));

function Probe() {
  useAuthUser();
  const [text, setText] = useState('');
  return <input aria-label="gõ" value={text} onChange={(e) => setText(e.target.value)} />;
}

describe('useAuthUser', () => {
  it('chỉ đăng ký listener một lần dù gõ nhiều phím, và hủy khi unmount', async () => {
    const unsubscribe = vi.fn();
    vi.mocked(onAuthStateChanged).mockReturnValue(unsubscribe);
    const { unmount } = render(<Probe />);
    await userEvent.type(screen.getByLabelText('gõ'), 'nguyenvanan');
    expect(onAuthStateChanged).toHaveBeenCalledTimes(1);
    unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
