/** What somebody can say of a stop that they found closed. */
export interface Closure {
  /** True when this phone has already said it. */
  readonly isSaid: boolean;
  readonly say: () => void;
  /** For who touched the wrong button. Null when it has already been sent, or has not been said. */
  readonly takeBack: (() => void) | null;
}
