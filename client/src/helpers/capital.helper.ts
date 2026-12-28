/** Starts a line with a capital letter: in Italian the days and the months do not have one. */
export function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
