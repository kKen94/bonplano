import type { SwapOption } from './swap-option.model';

export interface SwapListProps {
  /** What they would take the place of. */
  readonly name: string;
  readonly options: readonly SwapOption[];
  /** True when it is on a card already, and has to stand out from it. */
  readonly sunk: boolean;
  readonly onPick: (id: string) => void;
}
