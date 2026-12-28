/** Tells who hears the page that a button is the one, or one of those, that somebody picked: a button that stays down. */
export function chosenState(chosen: boolean): object {
  // React Native has no such attribute, and passes on what it does not know.
  return { 'aria-pressed': chosen };
}
