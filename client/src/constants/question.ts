import type { DayPart, MealKind, StayKind } from 'core';
import type { AddressParams } from '@/models/address-params.model';
import type { Draft, Length, Moment, Section } from '@/models/question.model';
import { FIRST_BUDGET } from './budget';

export const LENGTHS: readonly Length[] = ['evening', 'day', 'trip'];

export const SECTIONS: readonly Section[] = ['eat', 'sleep', 'fun'];

export const MOMENTS: readonly Moment[] = ['morning', 'afternoon', 'evening'];

export const STAY_KINDS: readonly StayKind[] = ['home', 'hotel', 'guesthouse', 'room'];

export const DINNER_KINDS: readonly MealKind[] = ['pizza', 'street-food', 'restaurant'];

/** The parts of a day that each section fills. The one for sleeping fills the nights. */
export const PARTS_OF_SECTION: Readonly<Record<Section, readonly DayPart[]>> = {
  eat: ['breakfast', 'lunch', 'dinner'],
  sleep: [],
  fun: ['morning', 'afternoon', 'evening'],
};

/** Beyond these it is a group, or a holiday: neither is planned by taste and budget alone. */
export const MAX_PEOPLE = 8;
export const MAX_NIGHTS = 14;

/** How far ahead somebody can ask: as far as the events of a city are looked for. */
export const DAYS_AHEAD = 365;

/** The day the app proposes until somebody picks one: a Saturday, from Monday as 1 to Sunday as 7. */
export const FIRST_WEEKDAY = 6;

/** The times for dinner that can be picked, in minutes: every half an hour, until an hour after the city's last one. */
export const DINNER_TIMES = { step: 30, after: 60 } as const;

/** Until when that Saturday can be today, in minutes after midnight: at six in the evening. */
export const LATEST_FOR_TODAY = 1080;

/** Whoever asks for today needs some minutes to get there, and times are easier to read when they are round. */
export const TIME_TO_GET_THERE = { atLeast: 15, roundTo: 15 } as const;

/** When the last day of a stay ends, in minutes after midnight: two in the morning. */
export const LAST_MINUTE = 1560;

/** How many changes to a plan its address can have: each one is worked out again when the page opens. */
export const MOST_SWAPS = 20;

/** How many places an address can leave out: more than anybody finds closed in a month. */
export const MOST_WITHOUT = 20;

/** What an address says while nobody has opened the page. */
export const NO_PARAMS: AddressParams = {};

/** The names in an address that are not of the question: which proposal, which day of it, and what was changed in it. */
export const PLAN_PARAMS = ['n', 'day', 'changes'] as const;

/** What the form says when it opens. The city and the day come with the data. */
export const FIRST_DRAFT: Draft = {
  city: null,
  date: null,
  since: null,
  budget: FIRST_BUDGET,
  people: 2,
  length: 'evening',
  nights: 2,
  arrive: 'afternoon',
  leave: 'afternoon',
  parts: ['breakfast', 'morning', 'lunch', 'afternoon', 'dinner', 'evening'],
  sections: SECTIONS,
  // Nobody finds themselves in the home of somebody else without having asked for it.
  stayKinds: ['home', 'hotel', 'guesthouse'],
  dinnerKinds: [],
  dinnerAt: null,
  events: [],
  bars: [],
  visits: [],
  without: [],
  luxury: false,
};
