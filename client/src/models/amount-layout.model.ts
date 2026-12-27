/** How the frame is filled. */
export interface FrameLayout {
  /** Whether the amount has a line of its own, above the two buttons. */
  readonly stacked: boolean;
  /** The room for the digits, beside the currency. */
  readonly room: number;
}

/** How an amount is written: how large, and in how much room. */
export interface AmountLayout {
  readonly fontSize: number;
  readonly width: number;
}
