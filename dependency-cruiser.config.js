/**
 * Who may import whom (docs/architecture.md). TypeScript already refuses the platform's names in core, whose
 * tsconfig.json leaves them out; these rules refuse the imports.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
export default {
  forbidden: [
    {
      name: 'no-circular',
      comment: 'Two files that need each other are one file, or miss a third one.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'core-stands-alone',
      comment: 'core runs on the phone, in the browser and in Node: it imports only its own files.',
      severity: 'error',
      from: { path: '^core/src' },
      to: { pathNot: '^core/src' },
    },
    {
      name: 'core-through-its-door',
      comment: 'The other workspaces use what core/src/index.ts exports, not the files behind it.',
      severity: 'error',
      from: { pathNot: '^core/' },
      to: { path: '^core/src', pathNot: '^core/src/index\\.ts$' },
    },
    {
      name: 'programs-apart',
      comment: 'The programs share core and the files in data/, never their own code.',
      severity: 'error',
      from: { path: '^(client|sources|api)/' },
      to: { path: '^(client|sources|api)/', pathNot: '^$1/' },
    },
    {
      name: 'code-without-tests',
      comment: 'What people run never imports a test.',
      severity: 'error',
      from: { path: '^(core|sources|client|api)/(src|scripts)' },
      to: { path: '/(__tests__|e2e)/' },
    },
    {
      name: 'nothing-missing',
      comment: 'An import that leads nowhere breaks at run time.',
      severity: 'error',
      from: {},
      // The engine of the api has some modules of its own, which are not files.
      to: { couldNotResolve: true, pathNot: '^cloudflare:' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(^|/)(dist|coverage|\\.expo|\\.cloudflare|test-results|playwright-report|ios|android)/' },
    tsConfig: { fileName: 'client/tsconfig.json' },
    // A type-only import counts too: a type from the wrong place is a dependency all the same.
    tsPreCompilationDeps: true,
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'require', 'node', 'default'] },
  },
};
