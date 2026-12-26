/**
 * A hidden gem, as somebody who says they live there reported it in the app. Two reports of one place are always two
 * people: whoever collects them hears each person once, and nothing here says who they are.
 */
export interface GemReport {
  /** The day it was sent, as "2026-12-26". */
  readonly date: string;
  /** What to go there for, such as a dish. Empty when the person does not say it. */
  readonly praises: readonly string[];
}
