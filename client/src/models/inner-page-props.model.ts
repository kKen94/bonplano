import type { Href } from 'expo-router';

export interface InnerPageProps {
  readonly title: string;
  /** What the page is about, under its title. */
  readonly about: string;
  /** The page it comes from, and what to call the arrow that leads there. */
  readonly back: Href;
  readonly backLabel: string;
  /** Where to change the question. Null on the pages that do not offer it. */
  readonly change: Href | null;
}
