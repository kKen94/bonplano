import type { CityData, CityList, CityMap } from './city-data.model';
import type { Followed } from './followed.model';
import type { Loading } from './loading.model';
import type { Question } from './question.model';
import type { Reports } from './reports.model';
import type { Search } from './search.model';
import type { World } from './world.model';

/** What the app keeps while it is open, so that a page finds what the one before it has already loaded or found. */
export interface Memory {
  readonly cities: () => Followed<Loading<CityList>>;
  readonly city: (id: string) => Followed<Loading<CityData>>;
  /** The places of a city that somebody can report. */
  readonly map: (id: string) => Followed<Loading<CityMap>>;
  /** One of the parts of the list of the cities of the world (world-part.helper.ts). */
  readonly world: (part: number) => Followed<Loading<World>>;
  /** The search for a question: the same one, for as long as the question and the data are the same. */
  readonly search: (question: Question, data: CityData) => Followed<Search>;
  /** What this phone has reported: it is still there when the app opens again. */
  readonly reports: Reports;
}
