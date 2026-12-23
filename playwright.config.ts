// Browser tests: they open the production build in a real browser.
// Set PW_CHANNEL to msedge or chrome to use a browser that is already installed;
// otherwise run `npx playwright install chromium` once.
import { defineConfig, devices } from '@playwright/test';

declare const process: { env: Record<string, string | undefined> };

const ci = Boolean(process.env.CI);
const channel = process.env.PW_CHANNEL;
const url = 'http://localhost:4199';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  workers: ci ? 2 : 4,
  reporter: 'list',
  use: {
    baseURL: url,
    channel,
    trace: 'retain-on-failure',
    // Animations off, so nothing is measured halfway through a fade.
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 375, height: 667 } } },
  ],
  webServer: {
    // Its own folder, so a real build in dist is left alone.
    command: 'npx vite build --outDir dist-e2e && npx vite preview --outDir dist-e2e --port 4199 --strictPort',
    url,
    // Not a real key: every TMDB answer is made up in e2e/fixtures.ts.
    env: { VITE_TMDB_API_KEY: 'test-key' },
    timeout: 120_000,
  },
});
