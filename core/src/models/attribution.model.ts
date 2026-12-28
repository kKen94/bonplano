/** Who published the data of a file, and what one can do with it. */
export interface Attribution {
  readonly by: string;
  readonly url: string;
  /** As the SPDX list calls it: "ODbL-1.0". */
  readonly licence: string;
  /** The day the data was read or, when it has one, the day it was made. */
  readonly date: string;
}
