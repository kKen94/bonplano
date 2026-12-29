/** One line of a robots.txt: what may be opened, or may not. */
export interface RobotRule {
  readonly allows: boolean;
  /** The beginning of the addresses it speaks of. A star stands for anything, and a dollar at the end for the end. */
  readonly path: string;
}

/** What a site asks of whoever goes by some names. */
export interface RobotRules {
  /** The rules for each name: a page may be opened when all of them let it. */
  readonly groups: readonly (readonly RobotRule[])[];
  /** How long it asks to wait between a page and the next one, in seconds. */
  readonly delay: number;
}
