/** Which places of a plan are open, to see why they are there. */
export interface Opened {
  readonly isOpen: (id: string) => boolean;
  /** The place that has just taken the place of another, or null. */
  readonly arrived: string | null;
  readonly toggle: (id: string) => void;
  /** A place that takes the place of another one stays open as it was. */
  readonly replace: (from: string, to: string) => void;
}
