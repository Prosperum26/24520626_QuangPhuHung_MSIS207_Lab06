import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from './App';

describe('App', () => {
  it('hiện tiêu đề và link tới các exercise', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Lab 06');
    expect(screen.getByRole('link', { name: /Ex 0/ })).toHaveAttribute('href', '/ex0');
  });
});
