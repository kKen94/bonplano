import type { ListedEvent, ListedExhibition, ListedPlace, Position } from 'core';
import type { EventPage } from './event-page.model.ts';
import type { EventRecord } from './event-record.model.ts';

/** An event of the agenda, with its page. */
export interface AgendaEvent {
  readonly record: EventRecord;
  readonly page: EventPage;
}

/** An event that can go in a plan. */
export interface NearEvent extends AgendaEvent {
  readonly position: Position;
  /** As "2026-12-27": the first one, when there is one alone. */
  readonly lastDay: string;
  readonly kind: EventKind;
  /** What it costs to go, with the ticket of the museum when it has to be paid too. Null when nobody writes it. */
  readonly price: number | null;
  /** What the ticket of the museum around it costs. Null when there is no museum. */
  readonly ticket: number | null;
  /** The hours of the museum around it. */
  readonly hours: ListedPlace['hours'];
}

/** What an event is, for whoever chooses. */
export type EventKind =
  | 'concert'
  | 'jazz'
  | 'classical'
  | 'electronic'
  | 'theatre'
  | 'comedy'
  | 'musical'
  | 'dance'
  | 'cinema'
  | 'talk'
  | 'guided-tour'
  | 'workshop'
  | 'exhibition'
  | 'other';

export interface EventsFound {
  readonly events: readonly ListedEvent[];
  readonly exhibitions: readonly ListedExhibition[];
}
