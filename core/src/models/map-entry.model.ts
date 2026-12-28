/** A place of the map that somebody can report, as they look for it: by its name, and by where it is. */
export interface MapEntry {
  /** The one it has on OpenStreetMap, as "n1704157708", or a name of ours when it is not there. */
  readonly id: string;
  readonly name: string;
  /** Null when nobody wrote it. */
  readonly address: string | null;
  /** When it has no address, the street of whatever is nearest: it tells two "Bar Sport" apart. */
  readonly near: string | null;
}
