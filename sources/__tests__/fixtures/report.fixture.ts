import type { Purpose, Report } from 'core';
import type { ReceivedReport } from '../../src/models/received-report.model.ts';
import { TODAY } from './city.fixture.ts';

let last = 0;

/** A number that no other report has. */
export function newId(): string {
  last += 1;

  return `00000000-0000-4000-8000-${last.toString().padStart(12, '0')}`;
}

function received(day: string, report: Report): ReceivedReport {
  return { day, report };
}

/** A gem that somebody reported in the city of the tests. */
export function gem(place: string, purposes: readonly Purpose[] = ['restaurant'], day = TODAY): ReceivedReport {
  return received(day, { kind: 'gem', id: newId(), city: 'a-city', place, purposes });
}

export function gems(count: number, place: string, day = TODAY): ReceivedReport[] {
  return Array.from({ length: count }, () => gem(place, ['restaurant'], day));
}

/** A place that somebody found closed. */
export function closure(place: string, date = TODAY): ReceivedReport {
  return received(date, { kind: 'closure', id: newId(), city: 'a-city', place, date, at: 1200 });
}

/** A gem that is not on the map: its words stay in the database, and here there is only that it exists. */
export function missing(city = 'a-city'): ReceivedReport {
  return received(TODAY, { kind: 'missing', id: newId(), city, name: '…', street: '…', purposes: ['bar'] });
}

/** A city that somebody would like. */
export function wanted(city: string): ReceivedReport {
  return received(TODAY, { kind: 'city', id: newId(), city });
}
