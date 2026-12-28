import type { CityEntry } from './city-data.model';
import type { Loading } from './loading.model';
import type { Draft, Question } from './question.model';

/** Everything that the form needs: what somebody has picked, and what the app already knows of where they ask for. */
export interface QuestionForm {
  readonly draft: Draft;
  readonly change: (changes: Partial<Draft>) => void;
  readonly cities: readonly CityEntry[];
  /** The city it is about, with the day that it is there. Null until the list of the cities arrives. */
  readonly place: { readonly city: CityEntry; readonly today: string } | null;
  /** The question as it stands, or null until there is a city. */
  readonly question: Question | null;
  /** What did not arrive, and how to ask for it again. */
  readonly trouble: Extract<Loading<unknown>, { readonly status: 'failed' }> | null;
}
