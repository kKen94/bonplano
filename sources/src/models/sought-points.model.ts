/** The points that the lines are made of, in the order of their ids, each with where it is once it has been found. */
export interface SoughtPoints {
  readonly ids: Float64Array;
  readonly latitudes: Float64Array;
  readonly longitudes: Float64Array;
}
