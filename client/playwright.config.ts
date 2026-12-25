import { defineConfig } from '@playwright/test';

const PORT = 4371;

/** Not only a small window: without `isMobile`, Chrome does not read the page's viewport as a phone does. */
const PHONE = { hasTouch: true, isMobile: true, viewport: { width: 360, height: 740 } };

/** The site as people get it, already built (`npm run build`), in a real browser: light and dark, phone and desk. */
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // The Chrome that is already on the machine, and on GitHub's runners: nothing to download.
    channel: 'chrome',
    locale: 'en-GB',
  },
  projects: [
    { name: 'phone, light', use: { ...PHONE, colorScheme: 'light' } },
    { name: 'phone, dark', use: { ...PHONE, colorScheme: 'dark' } },
    { name: 'desk, light', use: { colorScheme: 'light', viewport: { width: 1280, height: 800 } } },
  ],
  webServer: { command: `npx --no -- expo serve --port ${PORT}`, port: PORT, reuseExistingServer: false },
});
