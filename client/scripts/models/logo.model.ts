/** The colours of the sweet of the logo, as SVG writes them: "none" for a piece that is not drawn. */
export interface SweetColours {
  /** The paper at its sides. */
  readonly paper: string;
  readonly body: string;
  /** The light on its body. */
  readonly light: string;
}

/** The logo on its square. */
export interface LogoLook {
  readonly sweet: SweetColours;
  /** Behind the sweet. */
  readonly ground: string;
  /** How much of its square the sweet takes, from 0 to 1. */
  readonly scale: number;
  /** How round the corners of the square are, on 64 units. Straight, when it does not say. */
  readonly corner?: number;
}

export interface Icon extends LogoLook {
  readonly file: string;
  /** Its side, in pixels. */
  readonly size: number;
}
