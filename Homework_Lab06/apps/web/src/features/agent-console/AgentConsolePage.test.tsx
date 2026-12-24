import { Profiler } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AgentConsolePage } from './AgentConsolePage';

// Response stream: mỗi token một chunk, giống API thật.
function streamResponse(count: number) {
  const encoder = new TextEncoder();
  let i = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (i >= count) return controller.close();
      controller.enqueue(encoder.encode(`t${i} `));
      i += 1;
      return new Promise((resolve) => setTimeout(resolve, 0));
    },
  });
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
}

async function runStream(mode: 'naive' | 'batched', count: number) {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(streamResponse(count))));
  let commits = 0;
  const view = render(
    <Profiler id="console" onRender={() => (commits += 1)}>
      <AgentConsolePage />
    </Profiler>,
  );
  if (mode === 'naive') await userEvent.click(screen.getByRole('radio', { name: /Mỗi chunk/ }));
  const before = commits;
  await userEvent.click(screen.getByRole('button', { name: 'Chạy stream' }));
  expect(await screen.findByText(`${count} token, xong`, {}, { timeout: 5000 })).toBeInTheDocument();
  const output = screen.getByRole('region', { name: 'Câu trả lời của agent' });
  view.unmount();
  return { commits: commits - before, text: output.textContent ?? '' };
}

describe('AgentConsolePage (A4)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('cả hai chế độ ra đủ token, đúng thứ tự', async () => {
    for (const mode of ['naive', 'batched'] as const) {
      const { text } = await runStream(mode, 50);
      expect(text.trim().split(' ')).toEqual(Array.from({ length: 50 }, (_, i) => `t${i}`));
    }
  });

  it('gom theo frame: số lần commit ít hơn hẳn cách mỗi chunk một lần render', async () => {
    const naive = await runStream('naive', 200);
    const batched = await runStream('batched', 200);
    expect(naive.commits).toBeGreaterThanOrEqual(200);
    expect(batched.commits).toBeLessThan(naive.commits / 2);
  });

  it('API lỗi thì báo, nút "Bấm thử" vẫn dùng được', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('', { status: 500 }))));
    render(<AgentConsolePage />);
    await userEvent.click(screen.getByRole('button', { name: 'Chạy stream' }));
    expect(await screen.findByText('Không kết nối được API.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Bấm thử (0)' }));
    expect(screen.getByRole('button', { name: 'Bấm thử (1)' })).toBeInTheDocument();
  });
});
