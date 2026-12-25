import type { ReactElement } from 'react';

/**
 * What a browser writes on the tab, for a page that Expo does not ask for its metadata. React moves it to the head, in the
 * file of the page too: with Expo's own `Head` it would only come with the scripts.
 */
export function TabTitle({ children }: { readonly children: string }): ReactElement {
  return <title>{children}</title>;
}
