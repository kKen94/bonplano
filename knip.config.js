/**
 * Knip: files, exports and dependencies that nothing uses. It reads the workspaces from package.json, and the entry
 * points of each tool (Expo Router, Vitest, Jest, Playwright, ESLint) from their configs.
 *
 * @type {import('knip').KnipConfig}
 */
export default {
  workspaces: {
    '.': {},
    // What core offers and nobody asks for is unused too.
    core: { includeEntryExports: true },
    sources: { entry: ['scripts/*.ts'] },
    client: {},
    api: {},
  },
};
