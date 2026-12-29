/** A page of a guide, without what is around the article. */
export interface Article {
  readonly url: string;
  readonly title: string;
  /** The day it was published, as "2026-12-27". Null when the page does not say it. */
  readonly date: string | null;
  /** Who signs it. Null when nobody does, or when "the editors" do. */
  readonly author: string | null;
  /** With every block on a line of its own. */
  readonly text: string;
}
