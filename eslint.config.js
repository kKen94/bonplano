import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import react from '@eslint-react/eslint-plugin';
import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import expo from 'eslint-plugin-expo';
import { importX } from 'eslint-plugin-import-x';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

/** A double cast through `unknown` silences the type checker instead of fixing the type. */
const NO_DOUBLE_CAST = {
  selector: "TSAsExpression[expression.type='TSAsExpression'][expression.typeAnnotation.type='TSUnknownKeyword']",
  message: 'No `as unknown as`: fix the type, or narrow it with a check.',
};

/** A skipped test, or one that runs alone, switches the others off while everything stays green. */
const NO_SWITCHED_OFF_TESTS = [
  'MemberExpression[property.name=/^(only|skip|todo|fixme)$/]',
  'Identifier[name=/^[fx](it|test|describe)$/]',
].map(selector => ({ selector, message: 'Every test runs: fix it, or delete it.' }));

/** The top of a file, whether what it declares is exported or not. */
const TOP = ':matches(Program, Program > ExportNamedDeclaration)';

/** Each thing in the file of its kind, so that everybody knows where to look for it (docs/architecture.md). */
const TYPES_IN_MODELS = {
  selector: `${TOP} > :matches(TSInterfaceDeclaration, TSTypeAliasDeclaration, TSEnumDeclaration)`,
  message: 'A type goes in models/.',
};
const VALUES_IN_CONSTANTS = {
  selector: `${TOP} > VariableDeclaration > VariableDeclarator:not([init.type=/Function/])`,
  message: 'A fixed value goes in constants, a style in styles/.',
};
/** The same for a script, which starts at its top and keeps there what it finds out while it runs. */
const WRITTEN_VALUES_IN_CONSTANTS = {
  selector: `${TOP} > VariableDeclaration > VariableDeclarator[init.type=/^(Literal|(Template|Object|Array|Unary|Binary|Member|TSAs|TSSatisfies)(Literal|Expression))$/]`,
  message: VALUES_IN_CONSTANTS.message,
};
const FUNCTIONS_IN_HELPERS = {
  selector: 'Program > FunctionDeclaration, Program > VariableDeclaration > VariableDeclarator[init.type=/Function/]',
  message: 'A function that a file keeps for itself goes in helpers/.',
};
const NO_FUNCTIONS = {
  selector: `${TOP} > :matches(FunctionDeclaration, VariableDeclaration:has(> VariableDeclarator[init.type=/Function/]))`,
  message: 'This file holds values: a function goes in helpers/.',
};
const ONE_PER_FILE = {
  selector: 'Program > ExportNamedDeclaration ~ ExportNamedDeclaration',
  message: 'One component, or one hook, per file.',
};
const ONLY_TYPES = {
  selector: `${TOP} > :matches(VariableDeclaration, FunctionDeclaration, ClassDeclaration)`,
  message: 'A model holds types alone.',
};

/** What Hermes, the engine of the app on phones, does not have yet: the tests run in Node, which does. */
const NOT_ON_PHONES = [{ property: 'toSorted', message: 'Hermes does not have it: sort a copy.' }];

export default defineConfig([
  globalIgnores([
    '**/node_modules/',
    '**/dist/',
    '**/coverage/',
    '**/.expo/',
    '**/.cloudflare/',
    '**/expo-env.d.ts',
    '**/test-results/',
    '**/playwright-report/',
    'client/ios/',
    'client/android/',
  ]),
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  eslint.configs.recommended,
  comments.recommended,
  {
    // The configuration files, which Node runs.
    files: ['**/*.js'],
    languageOptions: { globals: { module: 'writable', process: 'readonly' } },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommendedTypeChecked, tseslint.configs.stylistic],
    plugins: { 'import-x': importX },
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    settings: {
      'import-x/resolver-next': [
        createTypeScriptImportResolver({
          noWarnOnMultipleProjects: true,
          project: ['core/tsconfig.json', 'sources/tsconfig.json', 'client/tsconfig.json', 'api/tsconfig.json'],
        }),
      ],
    },
    rules: {
      // Every eslint-disable comment says why, after `--`.
      '@eslint-community/eslint-comments/require-description': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/explicit-function-return-type': ['error', { allowExpressions: true }],
      // Every import is declared in the package.json next to the file.
      'import-x/no-extraneous-dependencies': 'error',
      // Node, then packages, then the app's own files, then relative paths.
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
          pathGroups: [{ pattern: '@/**', group: 'internal' }],
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      curly: ['error', 'all'],
      eqeqeq: 'error',
      'no-console': 'error',
      'no-restricted-properties': ['error', ...NOT_ON_PHONES],
      'no-restricted-syntax': ['error', NO_DOUBLE_CAST],
      // Size limits: at most 400 lines per file and 75 per function.
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 75, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['client/{src,__tests__}/**/*.{ts,tsx}'],
    extends: [react.configs['recommended-type-checked'], reactHooks.configs.flat['recommended-latest']],
    plugins: { expo },
    rules: {
      // Expo replaces EXPO_PUBLIC_ variables in the text of the code: only when they are written in full.
      'expo/no-dynamic-env-var': 'error',
      'expo/no-env-var-destructuring': 'error',
    },
  },
  {
    // What the api writes there is its log, the only way it has to say that something broke.
    files: ['api/src/**'],
    rules: { 'no-console': ['error', { allow: ['error'] }] },
  },
  // Each thing in the file of its kind (docs/architecture.md). For a file, the last entry that names it is the one.
  {
    files: ['{core,sources,client,api}/src/**/*.{ts,tsx}', 'client/scripts/helpers/**'],
    ignores: ['**/*.d.ts'],
    rules: { 'no-restricted-syntax': ['error', NO_DOUBLE_CAST, TYPES_IN_MODELS, VALUES_IN_CONSTANTS] },
  },
  {
    files: ['{sources,client}/scripts/*.ts'],
    rules: { 'no-restricted-syntax': ['error', NO_DOUBLE_CAST, TYPES_IN_MODELS, WRITTEN_VALUES_IN_CONSTANTS] },
  },
  {
    files: ['client/src/{app,i18n}/**/*.{ts,tsx}'],
    ignores: ['**/*.d.ts'],
    rules: {
      'no-restricted-syntax': ['error', NO_DOUBLE_CAST, TYPES_IN_MODELS, VALUES_IN_CONSTANTS, FUNCTIONS_IN_HELPERS],
    },
  },
  {
    files: ['client/src/{components,hooks}/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        NO_DOUBLE_CAST,
        TYPES_IN_MODELS,
        VALUES_IN_CONSTANTS,
        FUNCTIONS_IN_HELPERS,
        ONE_PER_FILE,
      ],
    },
  },
  {
    files: [
      '{core,api}/src/constants.ts',
      'sources/src/constants/**',
      'client/{src,scripts}/{constants,styles,theme}/**',
      'client/src/i18n/texts.ts',
    ],
    rules: { 'no-restricted-syntax': ['error', NO_DOUBLE_CAST, TYPES_IN_MODELS, NO_FUNCTIONS] },
  },
  {
    files: ['{core,sources,client}/{src,scripts}/models/**'],
    rules: { 'no-restricted-syntax': ['error', NO_DOUBLE_CAST, ONLY_TYPES] },
  },
  {
    // A suite is one long function of short tests.
    files: ['**/__tests__/**', '**/e2e/**'],
    rules: {
      'max-lines-per-function': 'off',
      'no-restricted-syntax': ['error', NO_DOUBLE_CAST, ...NO_SWITCHED_OFF_TESTS],
    },
  },
  prettier,
]);
