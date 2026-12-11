import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // .env nằm ở Exercise_Lab06/ (dùng chung với api, mcp); chỉ biến VITE_* lộ ra trình duyệt.
  envDir: '..',
  // Web gọi API qua cùng origin, không cần CORS.
  server: { proxy: { '/api': 'http://localhost:3001' } },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
});
