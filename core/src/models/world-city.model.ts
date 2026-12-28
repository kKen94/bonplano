/** A city or a town of the world, as somebody looks for it. */
export interface WorldCity {
  /** The one it has on OpenStreetMap, as "n667350399". */
  readonly id: string;
  /** What who lives there calls it. */
  readonly name: string;
  /** What others call it, by language, when it is another name: { "it": "Lisbona" }. */
  readonly names?: Readonly<Record<string, string>>;
  /** As ISO 3166-1 writes it: "PT". */
  readonly country: string;
  /** How many people live there, when the map says it. */
  readonly people?: number;
  /** When its country has another one with the same name, the nearest city: it tells them apart. */
  readonly near?: string;
}
