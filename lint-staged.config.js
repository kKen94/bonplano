/**
 * What the pre-commit hook checks, on the staged files only. It reports and changes nothing: the fix is the author's to
 * make and to stage.
 */
export default {
  '*': ['prettier --check --ignore-unknown', 'secretlint --maskSecrets'],
  '*.{ts,tsx,js,json}': 'eslint --max-warnings 0 --no-warn-ignored',
};
