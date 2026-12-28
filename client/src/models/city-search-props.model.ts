import type { Attribution } from 'core';
import type { CityEntry } from './city-data.model';
import type { FoundOption } from './search-field-props.model';

export interface CitySearchProps {
  /** The ones that are ready. */
  readonly cities: readonly CityEntry[];
  /** Who publishes the list of the others. */
  readonly world: Attribution;
  /** Called with one that is ready. */
  readonly onPick: (id: string) => void;
}

export interface CityRequestProps {
  /** One that is not ready yet. */
  readonly city: FoundOption;
  /** Goes back to the list, to look for another one. */
  readonly onBack: () => void;
}
