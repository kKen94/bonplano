/** Where the numbers of the points of a group are read into. It is one for all the groups, which are tens of thousands. */
export interface PointRoom {
  readonly ids: Float64Array;
  readonly latitudes: Float64Array;
  readonly longitudes: Float64Array;
  /** When each was last changed, in the steps of its block. */
  readonly moments: Float64Array;
}
