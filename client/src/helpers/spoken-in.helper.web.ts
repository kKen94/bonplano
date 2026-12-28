/** Tells who hears the page that some words are in another language, so that they are read as they should. */
export function spokenIn(language: string): object {
  // React Native has no such attribute, and passes on what it does not know.
  return { lang: language };
}
