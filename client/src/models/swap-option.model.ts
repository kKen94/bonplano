import type { IconName } from './icon-props.model';
import type { Section } from './question.model';

/** Something that could take the place of a stop. */
export interface SwapOption {
  readonly id: string;
  readonly section: Section;
  readonly icon: IconName;
  readonly name: string;
  /** What it is and, when it is not at the same time, when. */
  readonly what: string;
  /** How much more the whole plan would cost, in whole euros: less than zero when it would cost less. */
  readonly more: number;
}
