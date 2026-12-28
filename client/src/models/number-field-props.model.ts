export interface NumberFieldProps {
  readonly title: string;
  readonly value: number;
  readonly least: number;
  readonly most: number;
  /** What the two buttons do, for who hears the app. */
  readonly less: string;
  readonly more: string;
  readonly onChange: (value: number) => void;
}
