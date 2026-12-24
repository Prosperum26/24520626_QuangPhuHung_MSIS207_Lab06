import * as Sentry from '@sentry/react';
import { initObservability } from './observability';

vi.mock('@sentry/react', () => ({
  init: vi.fn(),
  browserTracingIntegration: vi.fn(() => ({ name: 'BrowserTracing' })),
  captureException: vi.fn(),
  ErrorBoundary: () => null,
}));

describe('initObservability', () => {
  beforeEach(() => vi.clearAllMocks());

  it('không có DSN thì không khởi tạo Sentry', () => {
    expect(initObservability({})).toBe(false);
    expect(Sentry.init).not.toHaveBeenCalled();
  });

  it('có DSN thì bật browserTracingIntegration, trace tới localhost và API', () => {
    expect(initObservability({ dsn: 'https://k@o1.ingest.sentry.io/1', apiUrl: 'https://api.example.com' })).toBe(true);
    expect(Sentry.init).toHaveBeenCalledWith(
      expect.objectContaining({
        dsn: 'https://k@o1.ingest.sentry.io/1',
        integrations: [{ name: 'BrowserTracing' }],
        tracePropagationTargets: ['localhost', 'https://api.example.com'],
      }),
    );
    expect(Sentry.captureException).not.toHaveBeenCalled();
  });

  it('?sentry-test=1 gửi một event thử', () => {
    initObservability({ dsn: 'https://k@o1.ingest.sentry.io/1', search: '?sentry-test=1' });
    expect(Sentry.captureException).toHaveBeenCalledWith(expect.objectContaining({ message: 'Lab06 Sentry test event' }));
  });
});
