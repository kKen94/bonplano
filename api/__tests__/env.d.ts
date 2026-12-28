import type { D1Migration } from 'cloudflare:test';

declare global {
  namespace Cloudflare {
    /** What only the tests have, from vitest.config.js. */
    interface Env {
      readonly MIGRATIONS: D1Migration[];
    }
  }
}
