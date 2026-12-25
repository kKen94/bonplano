/** What a source thinks of a place: a page that only gives its name, or the news of its opening, is neutral. */
type Opinion = 'for' | 'neutral' | 'against';

/** What one page says about one place, after a program has read it. The words of the page are never kept. */
export interface Voice {
  /** Who publishes the page: "a-food-guide.example". */
  readonly publisher: string;
  /** The person who wrote it, when the page says so: on two sites they are still one voice. "The editors" is nobody. */
  readonly author: string | null;
  readonly url: string;
  /** The day it was published, as "2026-12-25", when the page says so. */
  readonly date: string | null;
  readonly opinion: Opinion;
  /** What exactly it praises, such as a dish. A menu read out loud is not praise. */
  readonly praises: readonly string[];
}
