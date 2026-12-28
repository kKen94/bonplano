/** Something that people look for by its name. */
export interface Findable<Item> {
  readonly item: Item;
  /** The words of its name, in the plainest way: whoever types "caffe" finds "Caffè". */
  readonly words: readonly string[];
}
