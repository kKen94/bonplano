/** Tells who hears the app that some words are in another language, so that they are read as they should. */
export function spokenIn(language: string): object {
  return { accessibilityLanguage: language };
}
