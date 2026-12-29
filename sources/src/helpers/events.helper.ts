import {
  type ListedEvent,
  type ListedExhibition,
  type ListedPlace,
  type ListedPrice,
  type Position,
  valueForMoney,
} from 'core';
import { AGENDA, EVENT_MINUTES, EVENT_WORDS, FINER_KINDS } from '../constants/agenda.ts';
import { MIN_SPENDS_TO_GUESS, USUAL_QUALITY } from '../constants/places.ts';
import type { AgendaEvent, EventKind, EventsFound, NearEvent } from '../models/agenda-event.model.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { EventPage } from '../models/event-page.model.ts';
import { kmBetween } from './distance.helper.ts';
import { isPartOfName } from './name.helper.ts';
import { readShowTimes } from './show-times.helper.ts';
import { median } from './statistics.helper.ts';

/**
 * Chooses the events that can go in a plan: near the center, on a known day and hour, with a ticket still to be had, and
 * not made for children.
 *
 * @param agenda the events that the city publishes, each with its page.
 * @param places the places of the city: an exhibition is open when the museum around it is.
 * @param facts where the city is.
 * @param first the first day to list, which is also the day the pages were read, as "2026-12-27".
 * @param last the last day to list.
 */
export function listEvents(
  agenda: readonly AgendaEvent[],
  places: readonly ListedPlace[],
  { center, reachKm }: CityFacts,
  { first, last }: { readonly first: string; readonly last: string },
): EventsFound {
  const near = agenda
    .map(event => toNear(event, places))
    .filter(event => {
      return kmBetween(event.position, center) <= reachKm && !event.page.isOff && !isForChildren(event);
    });
  const usualFor = usualPrices(near);
  const events: ListedEvent[] = [];
  const exhibitions: ListedExhibition[] = [];

  for (const event of near) {
    const { hours, kind, lastDay, page, position, price, record, ticket } = event;
    const usual = usualFor(event) ?? ticket;

    // Nobody says what it costs, nor what any other one does.
    if (usual === null) {
      continue;
    }

    const listed = {
      id: `agenda-${record.id}`,
      name: record.title.trim(),
      url: record.url,
      address: [page.venue, record.address].filter(part => part !== null).join(', '),
      position,
      categories: [kind],
      // An exhibition without a price of its own is in the ticket of the museum around it.
      price: toPrice(price, kind === 'exhibition' ? (ticket ?? usual) : usual, record.url, first),
      quality: qualityOf(price, usual, first),
    };
    const minutes = EVENT_MINUTES[kind];

    if (kind === 'exhibition') {
      exhibitions.push({ ...listed, from: record.start, to: lastDay, hours, minutes });
    } else {
      const starts =
        page.starts.length > 0 ? page.starts : readShowTimes(page.text, { first: record.start, last: lastDay });
      const times = starts.map(({ date, from }) => ({ date, from, to: from + minutes }));

      events.push({ ...listed, times: times.filter(({ date }) => first <= date && date <= last), endEstimated: true });
    }
  }

  return {
    events: events.filter(({ times }) => times.length > 0),
    exhibitions: exhibitions.filter(({ from, to }) => from <= last && first <= to),
  };
}

/** Puts beside an event what the museum around it says. */
function toNear(event: AgendaEvent, places: readonly ListedPlace[]): NearEvent {
  const { page, record } = event;
  const { coordinate, end, start } = record;
  const position = { latitude: coordinate?.lat ?? NaN, longitude: coordinate?.lon ?? NaN };
  const lastDay = end ?? start;
  const kind = kindOf(event, lastDay);
  const museum = museumAround(page.venue ?? record.address ?? '', position, places);
  const ticket = museum?.uses.find(use => use.type === 'visit')?.price.amount ?? null;

  return {
    ...event,
    position,
    lastDay,
    kind,
    // The price of a guided tour is not the one of the exhibition that it goes around.
    price: kind === 'exhibition' ? page.entry : priceWith(ticket, page),
    ticket,
    hours: museum?.hours ?? null,
  };
}

function priceWith(ticket: number | null, { isTicketApart, price }: EventPage): number | null {
  if (price === null || !isTicketApart) {
    return price;
  }

  return ticket === null ? null : price + ticket;
}

function isForChildren({ page: { labels, series } }: AgendaEvent): boolean {
  return [...labels, ...series].some(label => AGENDA.forChildren.test(label));
}

/**
 * Tells what kind of event it is, by the words it is announced with. The agenda says "musica" of a string quartet and of
 * a rock band, and nobody would like to get one for the other.
 */
function kindOf({ page, record }: AgendaEvent, lastDay: string): EventKind {
  const { categories_1: category, description, start, title } = record;
  const kind = AGENDA.kinds[category ?? ''] ?? 'other';

  const headline = [title, description, ...page.series, ...page.labels].join(' ');

  // A guided tour of an exhibition is listed among the exhibitions, but it has its own day.
  if (kind === 'exhibition' ? lastDay === start : AGENDA.guidedTour.test(headline)) {
    return 'guided-tour';
  }

  const likely = (FINER_KINDS[kind] ?? []).map(finer => {
    const { enough, words } = EVENT_WORDS[finer];

    // What is in the headline is enough by itself.
    return { finer, times: countOf(words, headline) + countOf(words, page.text) / enough };
  });
  const [most] = likely.sort((a, b) => b.times - a.times);

  return most !== undefined && most.times >= 1 ? most.finer : kind;
}

function countOf(words: RegExp, text: string): number {
  return [...text.matchAll(words)].length;
}

/**
 * What an event like that usually costs: null when nobody says it of any. When its page says that there is a ticket, the
 * free ones tell nothing of it.
 */
function usualPrices(events: readonly NearEvent[]): (event: NearEvent) => number | null {
  const known = events.flatMap(({ kind, price }) => (price === null ? [] : [{ kind, price }]));

  return ({ kind, page: { isPaid } }) => {
    const alike = isPaid ? known.filter(({ price }) => price > 0) : known;
    const same = alike.filter(event => event.kind === kind);
    const compared = same.length < MIN_SPENDS_TO_GUESS ? alike : same;

    return compared.length === 0 ? null : median(compared.map(({ price }) => price));
  };
}

/**
 * Nobody says how good an event is before it happens. So it is one like many others: a little better when it costs less
 * than the others of its kind, a little worse when it costs more.
 */
function qualityOf(price: number | null, usual: number, date: string): number {
  const value = price === null ? 1 : valueForMoney([{ item: '', amount: price, usual, url: '', date }], date);

  return Math.round(USUAL_QUALITY * value);
}

function toPrice(price: number | null, usual: number, url: string, date: string): ListedPrice {
  return price === null
    ? { amount: usual, estimated: true, of: null, url: null, date: null }
    : { amount: price, estimated: false, of: null, url, date };
}

/**
 * The museum that an event is in. The one next door is as near, and so is the palace around it, which can be free when
 * the museum is not: the name tells them apart.
 */
function museumAround(venue: string, position: Position, places: readonly ListedPlace[]): ListedPlace | undefined {
  const [itsName = ''] = venue.split(AGENDA.venueParts, 1);
  const [closest] = places
    .filter(({ name, uses }) => uses.some(({ type }) => type === 'visit') && isPartOfName(itsName, name))
    .map(place => ({ place, km: kmBetween(position, place.position) }))
    .filter(({ km }) => km <= AGENDA.sameBuildingKm)
    .sort((a, b) => a.km - b.km);

  return closest?.place;
}
