import '@testing-library/jest-dom/vitest';
// IndexedDB giả cho hàng đợi offline (A1).
import 'fake-indexeddb/auto';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
