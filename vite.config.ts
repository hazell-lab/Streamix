/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { staticPages } from './build/pages';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), staticPages(loadEnv(mode, '.', 'SITE_').SITE_URL)],
  test: {
    // jsdom gives the tests a fake browser (document, window, localStorage).
    environment: 'jsdom',
    // The browser tests in e2e run with Playwright instead.
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    // Longer than the 5 seconds a single wait may take (see tests/setup.ts).
    testTimeout: 20000,
    // A fake key so the TMDB service module loads; real requests are mocked.
    env: { VITE_TMDB_API_KEY: 'test-key' },
  },
}));
