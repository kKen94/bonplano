import { FIRST_DRAFT } from '@/constants/question';
import { formatTime, readTime } from '@/helpers/clock.helper';
import { cityOf, soonestIn, toQuestion, withoutThePast } from '@/helpers/draft.helper';
import { EVERYTHING, NOW, SATURDAY, WEDNESDAY, cityEntry } from '../fixtures/city.fixture';

const CITY = cityEntry(EVERYTHING);
const ELSEWHERE = { ...CITY, id: 'elsewhere', timeZone: 'America/New_York' };

/** A moment in the invented city, whose clocks are an hour ahead in winter. */
const at = (time: string): number => Date.parse(`${time}:00+01:00`);

describe('the city of a question', () => {
  it('Given a city that somebody picked, When it is looked for, Then it is that one', () => {
    expect(cityOf({ ...FIRST_DRAFT, city: 'elsewhere' }, [CITY, ELSEWHERE])).toBe(ELSEWHERE);
  });

  it('Given nobody picked it, or it is not there any more, When it is looked for, Then it is the first', () => {
    expect(cityOf(FIRST_DRAFT, [CITY, ELSEWHERE])).toBe(CITY);
    expect(cityOf({ ...FIRST_DRAFT, city: 'nowhere' }, [CITY, ELSEWHERE])).toBe(CITY);
  });

  it('Given no cities, When it is looked for, Then there is none', () => {
    expect(cityOf(FIRST_DRAFT, [])).toBeUndefined();
  });
});

describe('the day of a question', () => {
  it('Given a Wednesday, When nobody picks a day, Then it is the next Saturday, from its beginning', () => {
    expect(toQuestion(FIRST_DRAFT, CITY, NOW)).toEqual({
      ...FIRST_DRAFT,
      city: 'sampletown',
      date: SATURDAY,
      since: null,
    });
  });

  it.each([
    ['at six in the evening', '2027-01-16T18:00', '2027-01-16'],
    ['a minute later', '2027-01-16T18:01', '2027-01-23'],
    ['on the Sunday after', '2027-01-17T12:00', '2027-01-23'],
  ])('Given a Saturday %s, When nobody picks a day, Then it is %s: %s', (_, moment, expected) => {
    expect(toQuestion(FIRST_DRAFT, CITY, at(moment)).date).toBe(expected);
  });

  it('Given somebody asks for today, When it is ten past seven, Then nothing starts before half past', () => {
    expect(toQuestion({ ...FIRST_DRAFT, date: WEDNESDAY }, CITY, at('2027-01-13T19:10'))).toMatchObject({
      date: WEDNESDAY,
      since: 1170,
    });
  });

  it('Given ten to midnight, When somebody asks for today, Then it is its last minute, and not its first', () => {
    const { since } = toQuestion({ ...FIRST_DRAFT, date: WEDNESDAY }, CITY, at('2027-01-13T23:50'));

    expect(since).toBe(1439);
    // An address has the time as a clock says it, and there it has to come after all the rest of the day.
    expect(readTime(formatTime(since ?? 0))).toBe(since);
  });

  it('Given an address from this morning, When it is opened again tonight, Then its question is the same', () => {
    const draft = { ...FIRST_DRAFT, date: WEDNESDAY, since: 615 };

    expect(toQuestion(draft, CITY, at('2027-01-13T19:10')).since).toBe(615);
  });

  it('Given an address from another day, When its day comes, Then the time it was asked at does not count', () => {
    expect(toQuestion({ ...FIRST_DRAFT, date: SATURDAY, since: 615 }, CITY, NOW).since).toBeNull();
  });

  it('Given a city across the sea, When it is asked how soon one can be somewhere, Then it is by its own clocks', () => {
    // At ten in Rome it is four in the morning in New York.
    expect(soonestIn('America/New_York', NOW)).toBe(255);
  });
});

describe('going back to the form', () => {
  it('Given a day that is over, When the form opens again, Then no day is picked', () => {
    expect(withoutThePast({ ...FIRST_DRAFT, date: '2027-01-12', since: 600 }, CITY, NOW)).toEqual(FIRST_DRAFT);
  });

  it('Given today, or a day to come, When the form opens again, Then it is still picked, from now on', () => {
    expect(withoutThePast({ ...FIRST_DRAFT, date: WEDNESDAY, since: 540 }, CITY, NOW)).toMatchObject({
      date: WEDNESDAY,
      since: null,
    });
    expect(withoutThePast({ ...FIRST_DRAFT, date: SATURDAY }, CITY, NOW).date).toBe(SATURDAY);
  });

  it('Given places that were closed that day, When the form opens again, Then they are not left out for ever', () => {
    expect(withoutThePast({ ...FIRST_DRAFT, without: ['trattoria'] }, CITY, NOW).without).toEqual([]);
  });

  it('Given no day, When the form opens again, Then there is still none', () => {
    expect(withoutThePast(FIRST_DRAFT, CITY, NOW).date).toBeNull();
  });
});
