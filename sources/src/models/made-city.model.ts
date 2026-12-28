/** What came of making a city. */
export interface MadeCity {
  /** What to tell whoever asked for it, in Markdown: how much there is, and what to look at. */
  readonly text: string;
  /** False when somebody has to look at something before tomorrow. */
  readonly isAllRight: boolean;
}
