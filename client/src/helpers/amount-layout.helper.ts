import { BUTTON_SIZE, FRAME_BORDER, FRAME_PADDING, SIGN_WIDTH } from '@/constants/budget-frame';

/** The budget's digits are as large as their room allows, up to this size. */
const LARGEST_SIZE = 58;

/** The width of the widest digit of the number's font, the 4, and of the widest separator, in font sizes: measured. */
const DIGIT_WIDTH = 0.6;
const SEPARATOR_WIDTH = 0.3;

/** The space between the amount and each button, when they are on the same line. */
const AIR = 8;

/** The frame on a 320-point screen. In a narrower one, as an enlarged page is, buttons and amount do not fit one line. */
const NARROWEST_LINE = 280;

/** How the frame is filled. */
interface FrameLayout {
  /** Whether the amount has a line of its own, above the two buttons. */
  readonly stacked: boolean;
  /** The room for the digits, beside the currency. */
  readonly room: number;
}

/** How an amount is written: how large, and in how much room. */
interface AmountLayout {
  readonly fontSize: number;
  readonly width: number;
}

/**
 * Chooses how the frame of the budget is filled.
 *
 * @param width the width of the frame, in points.
 * @returns whether the amount is above the buttons, and the room for its digits.
 */
export function layoutFrame(width: number): FrameLayout {
  const line = width - 2 * (FRAME_BORDER + FRAME_PADDING) - SIGN_WIDTH;

  return width < NARROWEST_LINE
    ? { stacked: true, room: line }
    : { stacked: false, room: line - 2 * (BUTTON_SIZE + AIR) };
}

/**
 * Chooses how large an amount is written and how wide its field is. The field is as wide as its number, so that the
 * currency stays beside it and the two are in the middle.
 *
 * @param text the amount as it is shown, separators included.
 * @param room the room for it, in points.
 * @returns the font size and the width, in points.
 */
export function layoutAmount(text: string, room: number): AmountLayout {
  const digits = text.replace(/\D/g, '').length;
  const separators = text.length - digits;
  const width = digits * DIGIT_WIDTH + separators * SEPARATOR_WIDTH;
  const fontSize = Math.min(LARGEST_SIZE, Math.floor(room / width));

  return { fontSize, width: Math.ceil(width * fontSize) };
}
