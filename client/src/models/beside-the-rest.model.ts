/** The style of words that share their line with something that does not shrink. */
export interface BesideTheRest {
  readonly flexBasis: number;
  readonly flexGrow: 1;
  readonly flexShrink: 1;
}
