import type { CityEntry } from './city-data.model';
import type { GemForm } from './gem-form.model';

export interface GemFieldsProps {
  /** Where the place is. */
  readonly city: CityEntry;
}

export interface GemPlaceProps extends GemFieldsProps {
  readonly form: Pick<GemForm, 'draft' | 'change'>;
}
