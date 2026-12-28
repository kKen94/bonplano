export interface StepButtonProps {
  /** What the button shows. */
  readonly sign: '−' | '+';
  /** What the button does, for who hears the app instead of seeing it. */
  readonly label: string;
  /** Beside a number that is small too. */
  readonly small?: boolean;
  readonly disabled: boolean;
  readonly onPress: () => void;
}
