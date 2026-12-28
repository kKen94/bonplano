import type { City } from './city.model.ts';
import type { ListedEvent, ListedExhibition } from './listed-event.model.ts';
import type { ListedPlace } from './listed-place.model.ts';
import type { ListedStay } from './listed-stay.model.ts';

/** Everything the app knows about a city: it is downloaded once, and then it works without a network. */
export interface CityFiles {
  readonly city: City;
  readonly places: readonly ListedPlace[];
  readonly stays: readonly ListedStay[];
  readonly events: readonly ListedEvent[];
  readonly exhibitions: readonly ListedExhibition[];
}
