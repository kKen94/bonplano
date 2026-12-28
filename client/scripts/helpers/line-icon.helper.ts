/**
 * Draws one of the lines of the app.
 *
 * @param path the line, on a grid of 24 by 24.
 * @returns the SVG, as large as what it is put in. It is black: the app gives it the colour of the words beside it.
 */
export function drawLine(path: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%" fill="none"
    stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
}
