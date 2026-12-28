interface MapPoint {
  readonly lat: number;
  readonly lon: number;
}

/** A node has its own point; a way or a relation has the center of it. */
interface MapElement extends Partial<MapPoint> {
  readonly type: 'node' | 'way' | 'relation';
  readonly id: number;
  readonly center?: MapPoint;
  readonly tags?: Readonly<Record<string, string>>;
  /** As "2026-12-27T19:50:03Z". */
  readonly timestamp: string;
}

/** What the server of OpenStreetMap answers. */
export interface MapAnswer {
  readonly elements: readonly MapElement[];
  /** Why it gave up before the end, as when it is too busy: then some of the places are missing, or all of them. */
  readonly remark?: string;
}
