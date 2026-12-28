import type { CityData, CityEntry } from './city-data.model';
import type { Followed } from './followed.model';
import type { Loading } from './loading.model';
import type { Question } from './question.model';
import type { Search } from './search.model';

/** What the app keeps while it is open, so that a page finds what the one before it has already loaded or found. */
export interface Memory {
  readonly cities: () => Followed<Loading<readonly CityEntry[]>>;
  readonly city: (id: string) => Followed<Loading<CityData>>;
  /** The search for a question: the same one, for as long as the question and the data are the same. */
  readonly search: (question: Question, data: CityData) => Followed<Search>;
}
