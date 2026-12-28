/** One button for each thing to pick from, or one line cut in as many pieces. */
type ChoicesLook = 'chips' | 'segments';

export interface ChoiceProps {
  readonly label: string;
  readonly look: ChoicesLook;
  /** True when it lies on a card, and would not be seen on it. */
  readonly sunk: boolean;
  readonly chosen: boolean;
  readonly onPress: () => void;
}

export interface ChoicesProps<Value extends string> {
  /** What is picked here, for who hears the app. */
  readonly label: string;
  readonly look: ChoicesLook;
  /** True when they lie on a card, and would not be seen on it. */
  readonly sunk?: boolean;
  readonly options: readonly { readonly value: Value; readonly label: string }[];
  readonly chosen: readonly Value[];
  readonly onChoose: (value: Value) => void;
}
