export interface TextFieldProps {
  /** What it asks, for who hears the app: whoever sees it reads it above. */
  readonly label: string;
  readonly value: string;
  /** What to write in it, while it is empty. */
  readonly hint?: string;
  /** True when somebody has just asked for it: they can type at once. */
  readonly focused?: boolean;
  readonly onType: (value: string) => void;
}
