import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // .env nằm ở Homework_Lab06/ (dùng chung với api, mcp-audit-server); chỉ biến VITE_* lộ ra trình duyệt.
  envDir: '../..',
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
});
