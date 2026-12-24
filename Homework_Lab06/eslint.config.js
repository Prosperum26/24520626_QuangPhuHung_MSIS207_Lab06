import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import globals from 'globals';

// Pattern cấm của Lab 06 (AGENTS.md §4, project-rules.md §4) được chặn ngay ở lint.
const bannedImports = [
  { name: 'form-data', message: 'Dùng FormData của trình duyệt (slide 8).' },
  { name: 'gridfs-stream', message: 'GridFS đã bỏ, dùng signed upload (slide 10).' },
  { name: 'multer-gridfs-storage', message: 'GridFS đã bỏ, dùng signed upload (slide 10).' },
  { name: '@modelcontextprotocol/sdk', message: 'Dùng @modelcontextprotocol/server v2 (slide 13).' },
  { name: 'react-dom', message: 'Dùng createRoot từ react-dom/client (slide 7).' },
];

export default tseslint.config(
  { ignores: ['**/dist', '**/node_modules', '**/coverage', '**/src/generated', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    rules: {
      'no-restricted-imports': ['error', { paths: bannedImports }],
      'no-alert': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      // Tham số bắt buộc theo chữ ký (ví dụ `_next` của error middleware Express) đặt tiền tố `_`.
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks, 'jsx-a11y': jsxA11y },
    languageOptions: { globals: globals.browser },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'no-console': ['error', { allow: ['error', 'warn'] }],
    },
  },
  {
    files: ['apps/api/**/*.ts', 'packages/**/*.ts', 'tests/**/*.ts', '*.{js,ts}'],
    languageOptions: { globals: globals.node },
  },
  {
    // MCP stdio: stdout chỉ dành cho JSON-RPC, log phải ra stderr (slide 13, 26).
    files: ['packages/mcp-audit-server/**/*.ts'],
    rules: { 'no-console': ['error', { allow: ['error'] }] },
  },
);
