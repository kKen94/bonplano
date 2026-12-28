import type { WorldCity } from 'core';
import type { TFunction } from 'i18next';
import type { FoundOption } from '@/models/search-field-props.model';
import type { World } from '@/models/world.model';

/** Shows a city of the world: its name in the language of who reads, and what tells it from the others. */
export function cityOption(
  city: WorldCity,
  countries: World['countries'],
  t: TFunction,
  language: string,
): FoundOption {
  const { country, id, near } = city;
  const name = city.names?.[language] ?? city.name;
  const about = [
    ...(name === city.name ? [] : [city.name]),
    ...(near === undefined ? [] : [t('city.near', { city: near })]),
    countries[country]?.[language] ?? country,
  ];

  return { id, name, about: about.join(', ') };
}
