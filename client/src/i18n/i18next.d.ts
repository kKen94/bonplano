import 'i18next';
import type en from './en.json';

// A key that is not in en.json is a type error, not an empty space on the page.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof en };
  }
}
