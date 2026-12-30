import type { CityFiles, ListedPlace, ListedPrice, ListedStay, StayKind } from 'core';
import { BASE_TAGS } from '../constants/base.ts';
import { USUAL_BAR, USUAL_QUALITY } from '../constants/places.ts';
import { BED_KINDS, NO_REASONS } from '../constants/report-card.ts';
import type { ListedBasePlace } from '../models/listed-base-place.model.ts';
import type { JudgedCity, ReportCard } from '../models/report-card.model.ts';
import { useOnMap } from './use-on-map.helper.ts';

/** Writes the files that a city would have with the base alone, to ask the app for its evenings. */
export function offerOf(
  { id, name }: Pick<JudgedCity, 'id' | 'name'>,
  places: readonly ListedBasePlace[],
  { evening, times, usualBed, usualPrices }: Pick<ReportCard, 'evening' | 'times' | 'usualBed' | 'usualPrices'>,
  today: string,
): CityFiles {
  return {
    city: {
      id,
      onMap: id,
      name,
      language: 'en',
      timeZone: 'UTC',
      currency: 'EUR',
      times,
      rideFare: null,
      holidays: { dates: [], until: today, url: '', date: today },
    },
    places: places.flatMap(place => toPlace(place, usualPrices)),
    stays: places.flatMap(place => {
      const kind = bedIn(place.kinds);

      return kind === undefined ? [] : [toStay(place, kind, evening.people, usualBed)];
    }),
    stayCharges: null,
    events: [],
    exhibitions: [],
  };
}

/** What a place of the base is for in an evening: where one eats, or where one drinks. */
export function eveningUseOf({ cuisine, kinds }: ListedBasePlace): keyof ReportCard['usualPrices'] | null {
  const use = useOnMap({ tags: tagsOfKinds(kinds) });

  if (use === 'restaurant') {
    return /pizza/.test(cuisine ?? '') ? 'pizza' : use;
  }

  return use === 'street-food' || use === 'bar' ? use : null;
}

function toPlace(place: ListedBasePlace, prices: ReportCard['usualPrices']): readonly ListedPlace[] {
  const { address, cuisine, date, hours, id, latitude, longitude, name, site } = place;
  const use = eveningUseOf(place);

  if (use === null) {
    return [];
  }

  const price: ListedPrice = { amount: prices[use], estimated: true, of: null, url: null, date: null };
  const its = { quality: USUAL_QUALITY, reasons: NO_REASONS };

  return [
    {
      id,
      name,
      address,
      website: site,
      position: { latitude, longitude },
      hours: hours === null ? null : { text: hours, url: '', date },
      foundClosed: null,
      uses: [
        use === 'bar'
          ? { type: 'bar', categories: [USUAL_BAR], price, ...its }
          : { type: 'meal', kind: use, cuisine: cuisine ?? use, lunch: price, dinner: price, ...its },
      ],
    },
  ];
}

function toStay(
  { id, latitude, longitude }: ListedBasePlace,
  kind: StayKind,
  people: number,
  price: number,
): ListedStay {
  return {
    id,
    url: '',
    area: '',
    position: { latitude, longitude },
    kind,
    sleeps: people,
    minNights: 1,
    price,
    quality: USUAL_QUALITY,
    rating: 0,
    reviews: 0,
  };
}

/** What kind of bed a place has, by what the map calls it. */
function bedIn(kinds: string): StayKind | undefined {
  return kinds
    .split(';')
    .map(kind => BED_KINDS[kind])
    .find(kind => kind !== undefined);
}

/** The tags of the map that a place has been written with. */
function tagsOfKinds(kinds: string): Readonly<Record<string, string>> {
  return Object.fromEntries(
    kinds.split(';').flatMap(kind => {
      const known = Object.entries(BASE_TAGS).find(([, values]) => values.split('|').includes(kind));

      return known === undefined ? [] : [[known[0], kind]];
    }),
  );
}
