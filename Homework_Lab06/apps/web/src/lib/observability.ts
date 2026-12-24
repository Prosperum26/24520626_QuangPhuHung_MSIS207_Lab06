import * as Sentry from '@sentry/react';

interface ObservabilityEnv {
  dsn?: string;
  apiUrl?: string;
  search?: string;
}

// Slide 21, 32: Sentry + browserTracingIntegration() tự đo Core Web Vitals (LCP, INP, CLS) trong pageload/navigation.
// Không có VITE_SENTRY_DSN (dev, CI, test) thì không khởi tạo gì.
export function initObservability({ dsn, apiUrl, search = '' }: ObservabilityEnv) {
  if (!dsn) return false;
  Sentry.init({
    dsn,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 1.0,
    // Slide 32 ghi domain giả (Context.md §4 dòng 17): dùng localhost và URL API thật của mình.
    tracePropagationTargets: ['localhost', ...(apiUrl ? [apiUrl] : [])],
  });
  // Bằng chứng U-02: mở trang với ?sentry-test=1 để gửi một event thử.
  if (new URLSearchParams(search).has('sentry-test')) Sentry.captureException(new Error('Lab06 Sentry test event'));
  return true;
}

export const ErrorBoundary = Sentry.ErrorBoundary;
