/** The colours of the app, named by what they are for. */
export interface Palette {
  /** Behind everything. */
  readonly ground: string;
  /** A card on the ground. */
  readonly card: string;
  /** Sunk into a card or a field: a button that is not the main one. */
  readonly well: string;
  /** Where something is typed. */
  readonly input: string;
  /** Lines and borders. */
  readonly line: string;
  /** Text, and the frame of what is typed in. */
  readonly ink: string;
  /** Text that comes second. */
  readonly soft: string;
  /** Links, and the frame of what has the focus. */
  readonly link: string;
  /** The main button. */
  readonly accent: string;
  /** Text on the main button. */
  readonly onAccent: string;
  /** Behind a suggestion. */
  readonly offer: string;
  /** What somebody picked, the text on it and the ring around it. */
  readonly chosen: string;
  readonly onChosen: string;
  readonly ring: string;
  /** A short word that stands out on a card, and the text on it. */
  readonly tag: string;
  readonly onTag: string;
  /** Eating, and the text on it. */
  readonly eat: string;
  readonly onEat: string;
  /** Sleeping, and the text on it. */
  readonly sleep: string;
  readonly onSleep: string;
  /** Going out, and the text on it. */
  readonly fun: string;
  readonly onFun: string;
  /** The same three and the rides where they are thin, as in the bar of the money: pastels would be hard to tell apart. */
  readonly eatBar: string;
  readonly sleepBar: string;
  readonly funBar: string;
  readonly ridesBar: string;
}

/** The name of a colour. */
export type PaletteToken = keyof Palette;
