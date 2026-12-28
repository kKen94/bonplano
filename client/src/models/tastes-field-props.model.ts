import type { Draft } from './question.model';
import type { TasteGroup } from './taste-group.model';

export interface TastesFieldProps {
  /** What can be picked. */
  readonly groups: readonly TasteGroup[];
  readonly draft: Draft;
  readonly onChange: (changes: Partial<Draft>) => void;
}
