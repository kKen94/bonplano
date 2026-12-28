import { join } from 'node:path';
import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

// The tests run in a random order, so one that depends on another fails; Vitest prints the seed, and TEST_SEED replays it.
const seed = Number(process.env['TEST_SEED'] ?? Date.now());

export default defineConfig(async () => ({
  plugins: [
    // The engine that Cloudflare uses, with a database that is born and dies with each file of tests.
    cloudflareTest({
      config: true,
      remoteBindings: false,
      miniflare: {
        bindings: { MIGRATIONS: await readD1Migrations(join(import.meta.dirname, 'migrations')) },
        // No test talks to anybody.
        outboundService: () => {
          throw new Error('A test tried to open a connection.');
        },
      },
    }),
  ],
  test: {
    include: ['__tests__/**/*.spec.ts'],
    setupFiles: ['__tests__/setup/tables.ts'],
    sequence: { shuffle: true, seed },
    // A test that checks nothing is a failure, not a success.
    expect: { requireAssertions: true },
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      // The usual one asks the engine of Node, and this is another one.
      provider: 'istanbul',
      include: ['src/**/*.ts'],
      thresholds: { lines: 100, functions: 100, branches: 100, statements: 100 },
    },
  },
}));
