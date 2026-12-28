import type { ReactNode } from 'react';

export interface OpenerProps {
  readonly title: string;
  /** What is picked: it stays in sight while something else is open under it. */
  readonly value: string;
  /** True until there is something to pick from. */
  readonly disabled?: boolean;
  /** What opens, given what to call once something is picked. */
  readonly children: (close: () => void) => ReactNode;
}

export interface PickFieldProps<Value extends string> extends Pick<OpenerProps, 'title'> {
  readonly options: readonly { readonly value: Value; readonly label: string }[];
  readonly chosen: Value;
  readonly onChoose: (value: Value) => void;
}
