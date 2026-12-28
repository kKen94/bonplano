import type { TripPlace } from 'core';
import type en from '@/i18n/en.json';
import type { IconName } from '@/models/icon-props.model';
import type { Section } from '@/models/question.model';

/** What each kind of stop looks like: the section it belongs to, which gives it its colour, and its drawing. */
export const PLACE_LOOKS: Readonly<
  Record<TripPlace['type'], { readonly section: Exclude<Section, 'sleep'>; readonly icon: IconName }>
> = {
  breakfast: { section: 'eat', icon: 'cup' },
  lunch: { section: 'eat', icon: 'fork' },
  dinner: { section: 'eat', icon: 'fork' },
  visit: { section: 'fun', icon: 'landmark' },
  bar: { section: 'fun', icon: 'glass' },
  event: { section: 'fun', icon: 'ticket' },
};

/** What one says of an event in a sentence: "the concert". The other kinds are "the event". */
export const EVENTS_IN_A_SENTENCE: Readonly<Record<string, keyof typeof en.theEvent>> = {
  concert: 'concert',
  jazz: 'concert',
  electronic: 'concert',
  classical: 'concert',
  comedy: 'show',
  theatre: 'show',
  musical: 'show',
  dance: 'show',
  cinema: 'film',
};

/** How many kinds of place the title of a plan names: more of them would not fit on one line. */
export const MOST_IN_TITLE = 3;

/** What a price is called in the data when it is for a whole meal, as one guide writes it: "meal:a-guide.example". */
export const WHOLE_MEAL = /^meal:/;
