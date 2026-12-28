import { describe, expect, it } from 'vitest';
import { readReport } from '../../src/helpers/read-report.helper.ts';
import { ARRIVED, REPORTS } from '../fixtures/report.fixture.ts';

const { city, closure, gem, missing } = REPORTS;

/** A text of so many letters. */
const letters = (count: number): string => 'a'.repeat(count);

describe('readReport', () => {
  it.each(Object.values(REPORTS))(
    'Given a report of kind "$kind" as the app sends it, When it is read, Then it is whole',
    report => {
      expect(readReport(JSON.parse(JSON.stringify(report)), ARRIVED)).toEqual(report);
    },
  );

  it.each(Object.values(REPORTS))(
    'Given a report of kind "$kind" that says more than it has to, When it is read, Then the rest is left out',
    report => {
      const read = readReport({ ...report, day: '1999-01-01', email: 'somebody@example.com', weight: 1000 }, ARRIVED);

      expect(read).toEqual(report);
    },
  );

  it.each([
    ['nothing', null],
    ['a text', 'gem'],
    ['a number', 7],
    ['a list', [gem]],
    ['an empty report', {}],
    ['a kind that does not exist', { ...gem, kind: 'praise' }],
    ['a kind that every object has', { ...gem, kind: 'constructor' }],
    ['no number of its own', { ...gem, id: undefined }],
    ['a number that is not drawn at random', { ...gem, id: '1' }],
    ['a number with something after it', { ...gem, id: `${gem.id}\n` }],
    ['no city', { ...gem, city: undefined }],
    ['a city that is a path', { ...gem, city: '../secrets' }],
    ['a city with a name that is too long', { ...gem, city: letters(81) }],
  ])('Given %s, When it is read, Then there is no report', (_, value) => {
    expect(readReport(value, ARRIVED)).toBeNull();
  });

  it.each([
    ['no place', { ...gem, place: undefined }],
    ['a place that is not an id', { ...gem, place: 'Trattoria Alfa' }],
    ['a place that is a list', { ...gem, place: [gem.place] }],
    ['nothing to go there for', { ...gem, purposes: [] }],
    ['something else to go there for', { ...gem, purposes: ['restaurant', 'parking'] }],
    ['a purpose that is not in a list', { ...gem, purposes: 'restaurant' }],
    ['more purposes than there are', { ...gem, purposes: Array.from({ length: 50 }, () => 'restaurant') }],
  ])('Given a gem with %s, When it is read, Then there is no report', (_, value) => {
    expect(readReport(value, ARRIVED)).toBeNull();
  });

  it('Given a gem that says the same thing twice, When it is read, Then it says it once, in the usual order', () => {
    const read = readReport({ ...gem, purposes: ['pizza', 'breakfast', 'pizza'] }, ARRIVED);

    expect(read).toEqual({ ...gem, purposes: ['breakfast', 'pizza'] });
  });

  it.each([
    ['no name', { ...missing, name: undefined }],
    ['a name of spaces', { ...missing, name: '   ' }],
    ['a name that is too long', { ...missing, name: letters(81) }],
    ['no street', { ...missing, street: '' }],
    ['a street that is a number', { ...missing, street: 3 }],
    ['nothing to go there for', { ...missing, purposes: [] }],
  ])('Given a gem that is not on the map with %s, When it is read, Then there is no report', (_, value) => {
    expect(readReport(value, ARRIVED)).toBeNull();
  });

  it('Given a name on several lines, When it is read, Then it is on one, and nothing in it moves a cursor', () => {
    const read = readReport({ ...missing, name: '  Osteria\r\n\u001b[31m Nuova\u202e ', street: letters(80) }, ARRIVED);

    expect(read).toEqual({ ...missing, name: 'Osteria [31m Nuova', street: letters(80) });
  });

  it.each([
    ['no place', { ...closure, place: undefined }],
    ['no day', { ...closure, date: undefined }],
    ['a day that does not exist', { ...closure, date: '2026-02-30' }],
    ['a day that is still to come', { ...closure, date: '2026-12-30' }],
    ['a day that nobody remembers', { ...closure, date: '2026-11-27' }],
    ['no hour', { ...closure, at: undefined }],
    ['an hour that is a text', { ...closure, at: '1200' }],
    ['half a minute', { ...closure, at: 1200.5 }],
    ['an hour before the day', { ...closure, at: -1 }],
    ['an hour of two days later', { ...closure, at: 2880 }],
  ])('Given a place found closed with %s, When it is read, Then there is no report', (_, value) => {
    expect(readReport(value, ARRIVED)).toBeNull();
  });

  it.each([
    // In Auckland it is already tomorrow.
    ['the day after, where it has begun already', '2026-12-29'],
    ['thirty days before', '2026-11-28'],
  ])('Given a place found closed on %s, When it is read, Then the day is fine', (_, date) => {
    expect(readReport({ ...closure, date }, ARRIVED)).toEqual({ ...closure, date });
  });

  it.each(['sampletown', 'w72959652', 'n', 'n72959652x', 'n1234567890123456'])(
    'Given "%s" as a city that somebody would like, When it is read, Then there is no report',
    id => {
      expect(readReport({ ...city, city: id }, ARRIVED)).toBeNull();
    },
  );
});
