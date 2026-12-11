import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PostStream } from './PostStream';
import { samplePosts } from './sample';

describe('PostStream', () => {
  it('mỗi post có nút Thích / Xác minh / Chia sẻ có tên rõ ràng', async () => {
    const error = vi.spyOn(console, 'error');
    render(<PostStream posts={samplePosts} />);
    expect(screen.getAllByRole('article')).toHaveLength(samplePosts.length);
    const name = samplePosts[0]?.username ?? '';
    const like = screen.getByRole('button', { name: `Thích bài của ${name}` });
    expect(like).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(like);
    expect(like).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: `Xác minh bài của ${name}` })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: `Chia sẻ bài của ${name}` })).toBeInTheDocument();
    expect(error).not.toHaveBeenCalled(); // thiếu key sẽ ra console.error
  });
});
