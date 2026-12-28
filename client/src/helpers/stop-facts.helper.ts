import type {
  ListedEvent,
  ListedExhibition,
  ListedPlace,
  ListedPrice,
  ListedStay,
  PlaceUse,
  Position,
  TripPlace,
  Voice,
} from 'core';
import type { TFunction } from 'i18next';
import { DAY_AND_MONTH, MONTH, PAST_DAY } from '@/constants/date-formats';
import { WHOLE_MEAL } from '@/constants/places';
import { formatPrice } from '@/helpers/amount.helper';
import { formatDay } from '@/helpers/calendar.helper';
import { formatTime } from '@/helpers/clock.helper';
import { lookUp } from '@/helpers/look-up.helper';
import type { CityData } from '@/models/city-data.model';
import type { Fact, FactLink, StopFacts } from '@/models/stop-facts.model';

/** The name of a site, as people know it: without what comes before and after it in an address. */
function siteOf(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/[/?#].*$/, '');
}

function mapLink({ latitude, longitude }: Position, t: TFunction): FactLink {
  const at = `${latitude}/${longitude}`;

  return {
    label: t('stop.map'),
    url: `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=18/${at}`,
  };
}

function link(label: string, url: string | null): FactLink[] {
  return url === null ? [] : [{ label, url }];
}

/** A page and the day it is from, when it says so. One page is there once, whatever it is the source of. */
function pages(
  sources: readonly { url: string | null; date: string | null }[],
  t: TFunction,
  language: string,
): FactLink[] {
  const labels = new Map<string, string>();

  sources.forEach(({ url, date }) => {
    if (url !== null && !labels.has(url)) {
      const site = siteOf(url);
      labels.set(url, date === null ? site : t('stop.source', { site, date: formatDay(date, language, PAST_DAY) }));
    }
  });

  return [...labels].map(([url, label]) => ({ url, label }));
}

function priceFact({ amount, date, estimated, url }: ListedPrice, t: TFunction, language: string): Fact[] {
  const each = { amount: formatPrice(amount, language) };

  if (amount === 0) {
    // Most of the parks and of the churches are free, and nobody writes it.
    return estimated ? [{ text: t('stop.freeEstimated') }] : [];
  }

  if (estimated) {
    return [{ text: t('stop.eachEstimated', each) }];
  }

  // An old price has been brought to today: it is not the one that is written there.
  const from = url !== null && date !== null && { site: siteOf(url), date: formatDay(date, language, MONTH) };

  return [{ text: from ? t('stop.eachFrom', { ...each, ...from }) : t('stop.each', each) }];
}

function timeFact(place: TripPlace, t: TFunction): Fact[] {
  if (place.type === 'event') {
    return place.endEstimated ? [{ text: t('stop.endEstimated', { time: formatTime(place.time.to) }) }] : [];
  }

  const hours = place.open?.map(({ from, to }) => `${formatTime(from)}–${formatTime(to)}`).join(', ');

  if (hours === undefined) {
    return [{ text: t('stop.hoursUnknown') }];
  }

  return [{ text: place.maybeClosed ? t('stop.hoursOnHoliday', { hours }) : t('stop.hours', { hours }) }];
}

/** What a place is listed for: the same one can be a trattoria and a pizzeria. */
function purposeOf({ uses }: ListedPlace, place: TripPlace): PlaceUse | undefined {
  return uses.find(use =>
    use.type === 'meal'
      ? (place.type === 'lunch' || place.type === 'dinner') && place.kind === use.kind
      : use.type === place.type,
  );
}

function priceOf(use: PlaceUse, { type }: TripPlace): ListedPrice | null {
  return use.type === 'meal' ? use[type === 'dinner' ? 'dinner' : 'lunch'] : use.price;
}

/** What some voices praise, each thing once. */
function praisedBy(voices: readonly Voice[]): string {
  return [...new Set(voices.flatMap(({ praises }) => praises))].join(', ');
}

function reasonsOf({ reasons }: PlaceUse, t: TFunction, language: string): Fact[] {
  const { criticisedBy, gemReports, knownToVisitorsFrom, prices, recommendedBy } = reasons;
  const praised = praisedBy(recommendedBy);

  return [
    ...(recommendedBy.length > 0 ? [{ text: t('stop.recommended', { count: recommendedBy.length }) }] : []),
    ...(praised === '' ? [] : [{ text: t('stop.praises'), said: praised }]),
    ...(gemReports > 0 ? [{ text: t('stop.reported', { count: gemReports }) }] : []),
    ...(criticisedBy.length > 0 ? [{ text: t('stop.criticised', { count: criticisedBy.length }) }] : []),
    ...prices.flatMap(({ amount, item, usual }) => {
      const both = { amount: formatPrice(amount, language), usual: formatPrice(usual, language) };

      if (both.amount === both.usual) {
        // It costs what it costs elsewhere: that is not why it is here.
        return [];
      }

      return WHOLE_MEAL.test(item)
        ? { text: t('stop.comparedMeal', both) }
        : { text: t('stop.compared', both), said: item };
    }),
    ...(knownToVisitorsFrom.length > 0
      ? [{ text: t('stop.knownToVisitors', { guides: knownToVisitorsFrom.join(', ') }) }]
      : []),
  ];
}

/** What whoever goes there should know: somebody found it closed in these days. */
function cautionOf({ foundClosed }: ListedPlace, t: TFunction, language: string): string | null {
  if (foundClosed === null) {
    return null;
  }

  return t('stop.foundClosed', {
    count: foundClosed.people,
    date: formatDay(foundClosed.last, language, DAY_AND_MONTH),
  });
}

function factsOfPlace(listed: ListedPlace, place: TripPlace, t: TFunction, language: string): StopFacts {
  const use = purposeOf(listed, place);
  const price = use && priceOf(use, place);
  const { recommendedBy = [], criticisedBy = [], prices = [] } = use?.reasons ?? {};

  return {
    facts: [
      ...(listed.address === null ? [] : [{ text: listed.address }]),
      ...(price ? priceFact(price, t, language) : []),
      ...timeFact(place, t),
    ],
    caution: cautionOf(listed, t, language),
    reasons: use ? reasonsOf(use, t, language) : [],
    sources: pages(
      [...recommendedBy, ...criticisedBy, price, ...prices, listed.hours].filter(
        source => source !== null && source !== undefined,
      ),
      t,
      language,
    ),
    links: [mapLink(listed.position, t), ...link(t('stop.website'), listed.website)],
  };
}

/** What happens at its own time, or for some weeks, is there because the city has it in its agenda. */
function factsOfEvent(
  listed: ListedEvent | ListedExhibition,
  place: TripPlace,
  t: TFunction,
  language: string,
): StopFacts {
  return {
    facts: [
      ...(listed.address === null ? [] : [{ text: listed.address }]),
      ...priceFact(listed.price, t, language),
      ...timeFact(place, t),
    ],
    caution: null,
    reasons: [],
    sources: pages([listed.price, ...('hours' in listed && listed.hours ? [listed.hours] : [])], t, language),
    links: [{ label: t('stop.eventPage'), url: listed.url }, mapLink(listed.position, t)],
  };
}

/** What the people who slept there think of it: "4.87 out of 5, 120 reviews". */
export function ratingOf({ rating, reviews }: ListedStay, t: TFunction, language: string): string {
  const stars = new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(rating);

  return t('stop.rating', { count: reviews, rating: stars });
}

/** What there is to say of somewhere to sleep. */
export function factsOfStay({ position, url }: ListedStay, t: TFunction): StopFacts {
  return {
    facts: [{ text: t('stop.nightPrice') }],
    caution: null,
    reasons: [],
    sources: [],
    links: [{ label: t('stop.airbnb'), url }, mapLink(position, t)],
  };
}

/** What there is to say of a stop: what to know before going, why it was chosen and which pages say so. */
export function factsOfStop(place: TripPlace, { listed }: CityData, t: TFunction, language: string): StopFacts {
  const item = lookUp(listed, place.id);

  return 'uses' in item ? factsOfPlace(item, place, t, language) : factsOfEvent(item, place, t, language);
}
