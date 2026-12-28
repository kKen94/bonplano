import { closedHere, findKept, readKept, writeKept } from '@/helpers/kept-reports.helper';
import { setTheClock } from '../fixtures/app.fixture';
import { CLOSURE, GEM, MISSING, WANTED, keepOnThePhone, kept } from '../fixtures/reports.fixture';

beforeEach(() => {
  setTheClock();
});

describe('what a phone keeps of what it has reported', () => {
  it('Given some reports, When the app opens again, Then they are all there', () => {
    const reports = [GEM, MISSING, CLOSURE, WANTED].map(report => kept(report));

    writeKept(reports);

    expect(readKept()).toEqual(reports);
  });

  it('Given a phone that has never reported anything, When it is read, Then there is nothing', () => {
    expect(readKept()).toEqual([]);
  });

  it.each([
    ['half a file', '[{"report":'],
    ['something else', '{"report":1}'],
    ['a list of other things', [null, 3, 'gem', {}]],
    ['a report without its day', [{ ...kept(GEM), day: 'yesterday' }]],
    ['a report whose day is a number', [{ ...kept(GEM), day: 20270113 }]],
    ['a report without a name', [{ ...kept(GEM), name: null }]],
    ['a report at no step', [{ ...kept(GEM), step: 'lost' }]],
    ['a report that the api would refuse', [{ ...kept(GEM), report: { ...kept(GEM).report, purposes: [] } }]],
  ])('Given %s on the phone, When it is read, Then it is left out, and the app opens', (_, written) => {
    keepOnThePhone(written);

    expect(readKept()).toEqual([]);
  });

  it('Given a place found closed, When thirty days have passed, Then it is proposed again', () => {
    const closed = (day: string): unknown => kept({ ...CLOSURE, date: day }, { day });
    keepOnThePhone([closed('2026-12-14'), closed('2026-12-13')]);

    expect(readKept().map(({ day }) => day)).toEqual(['2026-12-14']);
  });

  it('Given places found closed in two cities, When one is asked for, Then only its own are left out', () => {
    const reports = [kept(CLOSURE), kept({ ...CLOSURE, city: 'elsewhere', place: 'other' }), kept(GEM)];

    expect(closedHere(reports, 'sampletown')).toEqual(['trattoria']);
  });

  it.each([
    ['the same gem, for something else', { ...GEM, purposes: ['pizza'] as const }, true],
    ['a gem that was found closed', { ...CLOSURE, place: GEM.place }, false],
    ['the same name, written in another way', { ...MISSING, name: 'DA PSÌ' }, true],
    ['the same name in another street', { ...MISSING, street: 'Via Chi' }, false],
    ['the same city', WANTED, true],
    ['another city', { ...WANTED, city: 'n3' }, false],
  ])('Given %s, When it is looked for, Then whether it is there already is: %s', (_, report, expected) => {
    expect(
      findKept(
        [GEM, MISSING, WANTED].map(one => kept(one)),
        report,
      ) !== undefined,
    ).toBe(expected);
  });
});
