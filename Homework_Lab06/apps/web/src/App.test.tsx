import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from './App';

describe('App', () => {
  it('hub hiện tiêu đề và link tới từng phần', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('S3T Pulse');
    expect(screen.getByRole('link', { name: /HW1/ })).toHaveAttribute('href', '/feed');
    expect(screen.getByRole('link', { name: /HW3/ })).toHaveAttribute('href', '/streak');
  });
});
