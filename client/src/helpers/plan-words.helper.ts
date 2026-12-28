import type { TripPlace, TripPlan } from 'core';
import type { TFunction } from 'i18next';
import { EVENTS_IN_A_SENTENCE, MOST_IN_TITLE } from '@/constants/places';
import { capital } from '@/helpers/capital.helper';
import { lookUp } from '@/helpers/look-up.helper';
import en from '@/i18n/en.json';
import type { CityData, Listed } from '@/models/city-data.model';
import type { KindWord } from '@/models/kind-word.model';

function isKind(word: string): word is keyof typeof en.kind {
  return Object.hasOwn(en.kind, word);
}

function isCuisine(word: string): word is keyof typeof en.cuisine {
  return Object.hasOwn(en.cuisine, word);
}

/**
 * Finds the word for what a stop is. The files of a city can have cuisines and categories that no text has a word for:
 * then it is called by the kind of place.
 */
export function wordOf(place: TripPlace): KindWord {
  switch (place.type) {
    case 'breakfast':
      return 'kind.breakfast';
    case 'lunch':
    case 'dinner':
      // A pizzeria is not "Italian food".
      return place.kind !== 'pizza' && isCuisine(place.cuisine) ? `cuisine.${place.cuisine}` : `kind.${place.kind}`;
    default:
      return `kind.${place.categories.find(isKind) ?? place.type}`;
  }
}

/** What to call an event in the middle of a sentence: "the concert". */
export function eventInASentence(event: Listed): `theEvent.${keyof typeof en.theEvent}` {
  const words = 'categories' in event ? event.categories.map(category => EVENTS_IN_A_SENTENCE[category]) : [];

  return `theEvent.${words.find(word => word !== undefined) ?? 'event'}`;
}

/** The name of a stop or, for somewhere to sleep, what it is and where: its owner's name would say nothing. */
export function nameOf(
  { id, type }: Pick<TripPlace, 'id'> & { readonly type: TripPlace['type'] | 'stay' },
  { listed, stays }: CityData,
  t: TFunction,
): string {
  if (type !== 'stay') {
    return lookUp(listed, id).name;
  }

  const stay = lookUp(stays, id);

  return t(stay.private ? 'stay.private' : 'stay.shared', { area: stay.area });
}

/** What one would call a plan: the kinds of its best stops, in the order they come. */
export function titleOf({ days, stay }: TripPlan, data: CityData, t: TFunction): string {
  const places = days.flatMap(({ stops }) => stops.map(({ place }) => place));
  // Every trip has breakfasts: they say little of it, unless there is nothing else.
  const telling = places.some(({ type }) => type !== 'breakfast')
    ? places.filter(({ type }) => type !== 'breakfast')
    : places;
  const words = (some: readonly TripPlace[]): string[] => [...new Set(some.map(place => t(wordOf(place))))];
  const best = words([...telling].sort((one, other) => other.quality - one.quality)).slice(0, MOST_IN_TITLE);

  return telling.length === 0 && stay !== null
    ? nameOf(stay, data, t)
    : capital(
        words(telling)
          .filter(word => best.includes(word))
          .join(' + '),
      );
}
