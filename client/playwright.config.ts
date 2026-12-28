import { defineConfig } from '@playwright/test';

const PORT = 4371;

/** Not only a small window: without `isMobile`, Chrome does not read the page's viewport as a phone does. */
const PHONE = { hasTouch: true, isMobile: true, viewport: { width: 360, height: 740 } };

/** Who writes everything twice as large has room for half of it. It is the same in every colour, so it has its own phone. */
const LARGE_WORDS = '**/large-words.e2e.ts';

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
    launchOptions: { args: ['--host-resolver-rules=MAP phone.test localhost'] },
    locale: 'en-GB',
  },
  projects: [
    { name: 'phone, light', testIgnore: LARGE_WORDS, use: { ...PHONE, colorScheme: 'light' } },
    { name: 'phone, dark', testIgnore: LARGE_WORDS, use: { ...PHONE, colorScheme: 'dark' } },
    { name: 'phone, large words', testMatch: LARGE_WORDS, use: { ...PHONE, viewport: { width: 180, height: 370 } } },
    {
      name: 'desk, light',
      testIgnore: LARGE_WORDS,
      use: { colorScheme: 'light', viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: { command: `npx --no -- expo serve --port ${PORT}`, port: PORT, reuseExistingServer: false },
});
