import type { CityData } from './city-data.model';
import type { Loading } from './loading.model';
import type { Question } from './question.model';

/** What somebody asks, and all that the app knows of the city they ask about. */
export interface Asked {
  readonly question: Question;
  readonly data: CityData;
}

/** The same while it arrives, or when the address is about a city that the app does not have. */
export type Asking = Loading<Asked> | { readonly status: 'unknown' };
