/** Something that changes by itself, and tells whoever follows it. */
export interface Followed<Value> {
  readonly read: () => Value;
  /** @returns what to call to stop following it. */
  readonly follow: (listener: () => void) => () => void;
}
