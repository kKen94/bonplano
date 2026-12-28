import { DAY_PARTS, MAX_BUDGET, MIN_BUDGET, isDay } from 'core';
import { BAR_CATEGORIES, EVENT_CATEGORIES, VISIT_CATEGORIES } from '@/constants/categories';
import {
  DINNER_KINDS,
  FIRST_DRAFT,
  LENGTHS,
  MAX_NIGHTS,
  MAX_PEOPLE,
  MOMENTS,
  MOST_WITHOUT,
  PLAN_PARAMS,
  SECTIONS,
  STAY_KINDS,
} from '@/constants/question';
import { formatTime, readTime } from '@/helpers/clock.helper';
import { asksForBed } from '@/helpers/form.helper';
import type { AddressParams } from '@/models/address-params.model';
import type { Draft } from '@/models/question.model';

/** What an address says under a name, or nothing: of a name that is there twice, the first. */
export function paramOf(params: AddressParams, name: string): string {
  return [params[name]].flat()[0] ?? '';
}

function oneOf<Value extends string>(text: string, values: readonly Value[], otherwise: Value): Value {
  return values.find(value => value === text) ?? otherwise;
}

/** The values that a list has, in their own order, whatever the order in the address. */
function someOf<Value extends string>(text: string, values: readonly Value[]): Value[] {
  const written = text.split(',');

  return values.filter(value => written.includes(value));
}

function numberIn(text: string, least: number, most: number, otherwise: number): number {
  return /^\d{1,9}$/.test(text) ? Math.min(most, Math.max(least, Number(text))) : otherwise;
}

/**
 * Reads what somebody asks from the address of a page. Anybody can write an address, or cut one while copying it: what
 * is not there, or makes no sense, is as when the form opens.
 */
export function readDraft(params: AddressParams): Draft {
  const text = (name: string): string => paramOf(params, name);
  const parts = someOf(text('parts'), DAY_PARTS);
  const sections = someOf(text('want'), SECTIONS);
  const stayKinds = someOf(text('beds'), STAY_KINDS);

  return {
    city: /^[a-z0-9-]+$/.test(text('city')) ? text('city') : null,
    date: isDay(text('date')) ? text('date') : null,
    since: readTime(text('since')),
    budget: numberIn(text('budget'), MIN_BUDGET, MAX_BUDGET, FIRST_DRAFT.budget),
    people: numberIn(text('people'), 1, MAX_PEOPLE, FIRST_DRAFT.people),
    length: oneOf(text('for'), LENGTHS, FIRST_DRAFT.length),
    nights: numberIn(text('nights'), 1, MAX_NIGHTS, FIRST_DRAFT.nights),
    arrive: oneOf(text('arrive'), MOMENTS, FIRST_DRAFT.arrive),
    leave: oneOf(text('leave'), MOMENTS, FIRST_DRAFT.leave),
    // Nobody asks for nothing.
    parts: parts.length === 0 ? FIRST_DRAFT.parts : parts,
    sections: sections.length === 0 ? FIRST_DRAFT.sections : sections,
    stayKinds: stayKinds.length === 0 ? FIRST_DRAFT.stayKinds : stayKinds,
    dinnerKinds: someOf(text('dinner'), DINNER_KINDS),
    dinnerAt: readTime(text('at')),
    events: someOf(text('events'), EVENT_CATEGORIES),
    bars: someOf(text('bars'), BAR_CATEGORIES),
    visits: someOf(text('visits'), VISIT_CATEGORIES),
    without: text('without')
      .split(',')
      .filter(id => /^[a-z0-9-]{1,80}$/.test(id))
      .slice(0, MOST_WITHOUT),
    luxury: text('level') === 'luxury',
  };
}

/**
 * Writes what somebody asks in the address of a page, so that going back, loading it again and sending it to a friend
 * give the same question. A taste that is not there means that anything will do.
 *
 * @returns every name that an address can have: the ones with nothing to say are undefined, and are not written.
 */
export function writeDraft(draft: Draft): Record<string, string | undefined> {
  const { bars, budget, city, date, dinnerAt, dinnerKinds, events, length, luxury, people, since, visits, without } =
    draft;
  const isTrip = length === 'trip';
  /** What is not asked now is there only when somebody changed it: if they go back to it, they find it as they left it. */
  const kept = (
    key: 'arrive' | 'leave' | 'nights' | 'parts' | 'sections' | 'stayKinds',
    isAsked: boolean,
  ): string | undefined =>
    isAsked || String(draft[key]) !== String(FIRST_DRAFT[key]) ? String(draft[key]) : undefined;

  return {
    city: city ?? undefined,
    date: date ?? undefined,
    since: since === null ? undefined : formatTime(since),
    for: length,
    budget: String(budget),
    people: String(people),
    nights: kept('nights', isTrip),
    arrive: kept('arrive', isTrip),
    leave: kept('leave', isTrip),
    parts: kept('parts', length === 'day'),
    want: kept('sections', length !== 'day'),
    beds: kept('stayKinds', asksForBed(draft)),
    dinner: dinnerKinds.join() || undefined,
    at: dinnerAt === null ? undefined : formatTime(dinnerAt),
    events: events.join() || undefined,
    bars: bars.join() || undefined,
    visits: visits.join() || undefined,
    without: without.join() || undefined,
    level: luxury ? 'luxury' : undefined,
  };
}

/**
 * What a page keeps of its address when it opens in another language: what somebody asks, and what they are looking at.
 * Anything else that an address has is not ours to pass on.
 */
export function ownParams(params: AddressParams): Record<string, string> {
  const names = [...Object.keys(writeDraft(FIRST_DRAFT)), ...PLAN_PARAMS];

  const written = names.map((name): [string, string] => [name, paramOf(params, name)]);

  return Object.fromEntries<string>(written.filter(([, value]) => value !== ''));
}
