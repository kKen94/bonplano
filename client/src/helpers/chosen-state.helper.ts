/** Tells who hears the app that a button is the one, or one of those, that somebody picked. On the web it is another. */
export function chosenState(chosen: boolean): object {
  return { 'aria-selected': chosen };
}
