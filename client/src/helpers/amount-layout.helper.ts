import {
  AIR_AROUND_AMOUNT,
  BUTTON_SIZE,
  DIGIT_WIDTH,
  FRAME_BORDER,
  FRAME_PADDING,
  LARGEST_DIGITS,
  NARROWEST_ONE_LINE_FRAME,
  SEPARATOR_WIDTH,
  SIGN_WIDTH,
} from '@/constants/budget-frame';
import type { AmountLayout, FrameLayout } from '@/models/amount-layout.model';

/**
 * Chooses how the frame of the budget is filled.
 *
 * @param width the width of the frame, in points.
 * @returns whether the amount is above the buttons, and the room for its digits.
 */
export function layoutFrame(width: number): FrameLayout {
  const line = width - 2 * (FRAME_BORDER + FRAME_PADDING) - SIGN_WIDTH;

  return width < NARROWEST_ONE_LINE_FRAME
    ? { stacked: true, room: line }
    : { stacked: false, room: line - 2 * (BUTTON_SIZE + AIR_AROUND_AMOUNT) };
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
  const fontSize = Math.min(LARGEST_DIGITS, Math.floor(room / width));

  return { fontSize, width: Math.ceil(width * fontSize) };
}
