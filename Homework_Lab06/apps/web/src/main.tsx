import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import { installModelContextShim } from './features/pulse/webmcp/modelContext';
import { ErrorBoundary, initObservability } from './lib/observability';
import './index.css';

// WebMCP chưa có trong trình duyệt nào: cài shim trước khi render (capstone M3).
installModelContextShim();
initObservability({ dsn: import.meta.env.VITE_SENTRY_DSN, apiUrl: import.meta.env.VITE_API_URL, search: window.location.search });

// React 19: dùng createRoot, không dùng API render cũ (slide 7, 23).
const container = document.getElementById('root');
if (!container) throw new Error('Root container missing');

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary fallback={<p role="alert">Có lỗi xảy ra. Tải lại trang để thử lại.</p>}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
