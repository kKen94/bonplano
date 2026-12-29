import type { AgendaEvent } from '../../src/models/agenda-event.model.ts';
import type { EventPage } from '../../src/models/event-page.model.ts';
import type { EventRecord } from '../../src/models/event-record.model.ts';
import { CENTER, TODAY } from './city.fixture.ts';

/** An event of today as the table has it, in the middle of the city. */
export function eventRecord(id: string, changes: Partial<EventRecord> = {}): EventRecord {
  return {
    id,
    title: `Event ${id}`,
    description: null,
    url: `https://agenda.example/events/${id}`,
    coordinate: { lat: CENTER.latitude, lon: CENTER.longitude },
    address: 'Via Roma 1',
    categories_1: 'musica',
    start: TODAY,
    end: null,
    ...changes,
  };
}

/** Its page: it starts at nine in the evening and costs 20. */
function eventPage(changes: Partial<EventPage> = {}): EventPage {
  return {
    isOff: false,
    starts: [{ date: TODAY, from: 1260 }],
    price: 20,
    entry: 20,
    isTicketApart: false,
    isPaid: true,
    venue: 'The Hall',
    labels: [],
    series: [],
    text: '',
    ...changes,
  };
}

export function agendaEvent(id: string, record: Partial<EventRecord> = {}, page: Partial<EventPage> = {}): AgendaEvent {
  return { record: eventRecord(id, record), page: eventPage(page) };
}

/** The page of an event, written the way the agenda writes them. */
export function eventHtml(...lines: readonly string[]): string {
  return [
    '<html><head><title>Not the event</title></head><body>',
    '<header><span>27 dicembre 2026, 21:00</span></header>',
    ...lines.map(line => `<p>${line}</p>`),
    '<h2>Dove</h2><div>@ The Hall</div>',
    '<h2>Potrebbe interessarti</h2><p>28 dicembre 2026, 18:00</p><p>Ingresso 3 €</p>',
    '</body></html>',
  ].join('\n');
}
