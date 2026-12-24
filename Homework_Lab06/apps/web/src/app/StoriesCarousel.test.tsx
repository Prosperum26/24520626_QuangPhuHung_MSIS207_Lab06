import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StoriesCarousel } from './StoriesCarousel';
import { incidentStories } from '../features/feed/stories';

describe('StoriesCarousel', () => {
  it('liệt kê stories sự cố và cuộn bằng nút có tên', async () => {
    const scrollBy = vi.fn();
    Element.prototype.scrollBy = scrollBy;
    render(<StoriesCarousel stories={incidentStories} />);
    expect(screen.getByRole('region', { name: 'Stories sự cố' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(incidentStories.length);
    await userEvent.click(screen.getByRole('button', { name: 'Story sau' }));
    await userEvent.click(screen.getByRole('button', { name: 'Story trước' }));
    expect(scrollBy.mock.calls.map(([arg]) => Math.sign((arg as ScrollToOptions).left ?? 0))).toEqual([1, -1]);
  });
});
