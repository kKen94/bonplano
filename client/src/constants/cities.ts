import type { CityHas, CityList } from '@/models/city-data.model';

/** What there is until the list of the cities arrives. */
export const NO_CITIES: CityList = { cities: [], world: null };

/** What the form takes for granted until it knows the city. */
export const HAS_ALL: CityHas = { stays: true, events: true };
