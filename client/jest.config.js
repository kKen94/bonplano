// The same conditions as core (core/vitest.config.js): a time zone that is neither Italy's nor UTC, and a random order.
process.env.TZ = 'Asia/Kolkata';

const shared = {
  setupFilesAfterEnv: ['<rootDir>/__tests__/setup.ts'],
  // A test starts with no calls of the one before it: in Jest, restoring a mock does not forget them.
  clearMocks: true,
  restoreMocks: true,
};

/** @type {import('jest').Config} */
export default {
  // The app as a phone runs it and, for what exists only on the web, as a browser does: `.web.spec` files.
  projects: [
    {
      ...shared,
      displayName: 'phone',
      preset: 'jest-expo',
      testMatch: ['<rootDir>/__tests__/**/!(*.web).spec.{ts,tsx}'],
    },
    {
      ...shared,
      displayName: 'web',
      preset: 'jest-expo/web',
      testMatch: ['<rootDir>/__tests__/**/*.web.spec.{ts,tsx}'],
    },
  ],
  randomize: true,
  collectCoverage: true,
  // Type declarations run nothing.
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts'],
  coverageThreshold: { global: { lines: 100, functions: 100, branches: 100, statements: 100 } },
};
