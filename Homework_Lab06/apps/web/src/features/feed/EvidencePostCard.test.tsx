import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EvidencePostCard } from './EvidencePostCard';
import { anPost as post } from './testData';


describe('EvidencePostCard', () => {
  it('nút xác minh là <button aria-pressed>, ảnh lazy có alt', async () => {
    render(<EvidencePostCard post={post} />);
    const verify = screen.getByRole('button', { name: `Xác minh bằng chứng của ${post.username}` });
    expect(verify).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(verify);
    expect(verify).toHaveAttribute('aria-pressed', 'true');
    expect(verify).toHaveTextContent('Đã xác minh');
    const img = screen.getByRole('img', { name: post.caption });
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(screen.getByRole('article')).not.toHaveAttribute('aria-busy');
  });

  it('thẻ optimistic hiện "Đang gửi" và khóa nút', () => {
    render(<EvidencePostCard post={post} pending />);
    expect(screen.getByRole('article')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Đang gửi…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xác minh/ })).toBeDisabled();
  });
});
