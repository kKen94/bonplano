export interface StepButtonProps {
  /** What the button shows. */
  readonly sign: '−' | '+';
  /** What the button does, for who hears the app instead of seeing it. */
  readonly label: string;
  readonly disabled: boolean;
  readonly onPress: () => void;
}
