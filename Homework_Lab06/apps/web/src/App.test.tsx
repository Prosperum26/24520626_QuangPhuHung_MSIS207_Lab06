import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from './App';

vi.mock('./app/AuthButton', () => ({ AuthButton: () => <button type="button">Đăng nhập bằng Google</button> }));

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe('App', () => {
  it('có skip link tới main, tiêu đề và nav', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Bỏ qua tới nội dung chính' })).toHaveAttribute('href', '#main');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('S3T Pulse');
    const nav = screen.getByRole('navigation', { name: 'Điều hướng chính' });
    expect(nav).toContainElement(screen.getByRole('link', { name: /HW1/ }));
  });

  it('điều hướng tới /feed và /streak', () => {
    renderAt('/feed');
    expect(screen.getByRole('link', { name: /HW1/ })).toHaveAttribute('aria-current', 'page');
    renderAt('/streak');
    expect(screen.getAllByText(/Man Dan FC/).length).toBeGreaterThan(0);
  });
});
