/** The measures of the budget's frame, in points: its styles and the size of its digits both start from here. */
export const FRAME_BORDER = 2;
export const FRAME_PADDING = 10;

/** The width of the frame until it is measured: the one it has on a 360-point phone. */
export const FIRST_FRAME_WIDTH = 320;

/** The two round buttons: above the 48 points that Android asks for something to tap, and the 44 of iOS. */
export const BUTTON_SIZE = 52;

/** The currency beside the digits: its font size, and the width of the "€" in it, measured. */
export const SIGN_SIZE = 32;
export const SIGN_WIDTH = 26;

/** The budget's digits are as large as their room allows, up to this size. */
export const LARGEST_DIGITS = 58;

/** The width of the widest digit of the number's font, the 4, and of the widest separator, in font sizes: measured. */
export const DIGIT_WIDTH = 0.6;
export const SEPARATOR_WIDTH = 0.3;

/** The space between the amount and each button, when they are on the same line. */
export const AIR_AROUND_AMOUNT = 8;

/** The frame on a 320-point screen. In a narrower one, as an enlarged page is, buttons and amount do not fit one line. */
export const NARROWEST_ONE_LINE_FRAME = 280;
