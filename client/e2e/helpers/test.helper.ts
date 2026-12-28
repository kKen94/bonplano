import { test as base } from '@playwright/test';
import { EVERYTHING, NOW, siteFiles } from '../../__tests__/fixtures/city.fixture';

/**
 * A browser on that Wednesday in January, with the invented city in the place of the real ones: those change every night,
 * and what a test expects would change with them.
 */
export const test = base.extend({
  context: async ({ context }, run) => {
    const files = siteFiles(EVERYTHING);
    await context.clock.setFixedTime(NOW);
    await context.route('**/cities/**', route => {
      const file = files[new URL(route.request().url()).pathname];

      return file === undefined ? route.fulfill({ status: 404 }) : route.fulfill({ json: file });
    });
    await run(context);
  },
});
