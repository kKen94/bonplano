import { type ReactElement, act } from 'react';
import { type Root, createRoot } from 'react-dom/client';

const drawn: Root[] = [];

/** Draws something as a browser does. */
export function draw(element: ReactElement): HTMLElement {
  const place = document.body.appendChild(document.createElement('div'));
  const root = createRoot(place);
  drawn.push(root);
  act(() => {
    root.render(element);
  });

  return place;
}

/** Leaves the page as it was, for the test that comes after. */
export function clear(): void {
  act(() => {
    drawn.splice(0).forEach(root => {
      root.unmount();
    });
  });
  document.body.replaceChildren();
}
