import { defineConfig } from 'vitest/config';

// The time zone is neither Italy's nor UTC, and has a half-hour offset: code that silently uses the machine's zone fails
// here instead of on somebody's phone.
process.env['TZ'] = 'Asia/Kolkata';

// The tests run in a random order, so one that depends on another fails; Vitest prints the seed, and TEST_SEED replays it.
const seed = Number(process.env['TEST_SEED'] ?? Date.now());

export default defineConfig({
  test: {
    include: ['__tests__/**/*.spec.ts'],
    setupFiles: ['__tests__/setup/network-guard.ts'],
    sequence: { shuffle: true, seed },
    // A test that checks nothing is a failure, not a success.
    expect: { requireAssertions: true },
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      thresholds: { lines: 100, functions: 100, branches: 100, statements: 100 },
    },
  },
});
