import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import react from '@eslint-react/eslint-plugin';
import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import expo from 'eslint-plugin-expo';
import { importX } from 'eslint-plugin-import-x';
import jsonc from 'eslint-plugin-jsonc';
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

export default defineConfig([
  globalIgnores([
    '**/node_modules/',
    '**/dist/',
    '**/coverage/',
    '**/.expo/',
    '**/expo-env.d.ts',
    '**/test-results/',
    '**/playwright-report/',
    'client/ios/',
    'client/android/',
  ]),
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  { files: ['**/*.{js,ts,tsx}'], extends: [eslint.configs.recommended, comments.recommended] },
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
          project: ['core/tsconfig.json', 'client/tsconfig.json'],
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
    // A suite is one long function of short tests.
    files: ['**/__tests__/**', '**/e2e/**'],
    rules: {
      'max-lines-per-function': 'off',
      'no-restricted-syntax': ['error', NO_DOUBLE_CAST, ...NO_SWITCHED_OFF_TESTS],
    },
  },
  {
    // The texts: a key is found by its name, and a new one has one place only. `npm run lint:fix` puts it there.
    files: ['client/src/i18n/*.json'],
    plugins: { jsonc },
    language: 'jsonc/json',
    rules: { 'jsonc/sort-keys': ['error', 'asc', { caseSensitive: false }] },
  },
  prettier,
]);
