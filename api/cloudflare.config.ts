import { bindings, defineConfig, triggers } from 'cf/config';
import databases from './databases.json' with { type: 'json' };
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' };

/**
 * The site and the api are one Worker, at one address (ADR 0022). `cf build` makes the one that people use, and
 * `cf build --mode try` the one to try things on. Each has a database of its own, whose id is in databases.json: it is
 * not a secret, because it opens nothing without a key. The ones there now are made up (README.md).
 */
export default defineConfig(({ mode }) => {
  const name = mode === 'try' ? 'bonplano-try' : 'bonplano';

  return {
    worker: {
      name,
      entrypoint,
      compatibilityDate: '2026-12-17',
      // A file is served without running any code, which is free however many people come.
      assets: { notFoundHandling: '404-page', runWorkerFirst: ['/api/*'] },
      env: {
        ASSETS: bindings.assets(),
        DB: bindings.d1({ id: databases[name] }),
        // From one internet address, in a minute. It is generous: on a mobile network many people share the same one.
        LIMITER: bindings.rateLimit({ namespace: '1001', simple: { limit: 10, period: 60 } }),
      },
      // The log of the requests would keep the internet address of who sends one (ADR 0020).
      observability: { enabled: true, logs: { invocationLogs: false } },
      triggers: [triggers.scheduled({ schedule: '41 1 * * *' })],
    },
  };
});
