import type { ReactElement } from 'react';
import { renderToString } from 'react-dom/server';

/** Writes something as `expo export` does for the site: nobody has opened it yet, and no clock goes. */
export function written(element: ReactElement): string {
  return renderToString(element);
}
