import type { IconName } from './icon-props.model';
import type { Section } from './question.model';

/** What a place of a plan is, on its line. */
export interface PlaceLine {
  readonly section: Section;
  readonly icon: IconName;
  readonly when: string;
  readonly name: string;
  /** What it is: "local cooking", "concert". Empty when the rest says it already. */
  readonly what: string;
  /** What it costs to everybody together, in whole euros. */
  readonly amount: number;
  /** True when no page says the price. */
  readonly estimated: boolean;
}

export interface PlaceRowProps extends PlaceLine {
  /** True on a card: what opens has all its width, with no line of a day beside it. */
  readonly onCard?: boolean;
  /** True while why it is there is open under it. */
  readonly open: boolean;
  /** True when it has just taken the place of another: who picked it is brought there. */
  readonly arrived: boolean;
  readonly onToggle: () => void;
}
