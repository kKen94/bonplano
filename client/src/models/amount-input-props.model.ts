export interface AmountInputProps {
  /** The budget, as the reader's language writes it. */
  readonly budget: string;
  /** What somebody is typing, or null when nobody is. */
  readonly typed: string | null;
  /** The room for the digits, in points. */
  readonly room: number;
  /** Whether it has a line of its own. */
  readonly alone: boolean;
  readonly onStart: () => void;
  readonly onType: (text: string) => void;
  readonly onStop: () => void;
}
