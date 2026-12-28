import { FIRST_DRAFT, MAX_NIGHTS, MAX_PEOPLE } from '@/constants/question';
import { ownParams, paramOf, readDraft, writeDraft } from '@/helpers/question-address.helper';
import type { Draft } from '@/models/question.model';

/** Something else than the form opens with, in every field. */
const PICKED: Draft = {
  city: 'sampletown',
  date: '2027-01-16',
  since: 1215,
  budget: 350,
  people: 3,
  length: 'trip',
  nights: 4,
  arrive: 'evening',
  leave: 'morning',
  parts: ['lunch', 'dinner'],
  sections: ['eat', 'fun'],
  stayKinds: ['hotel', 'room'],
  dinnerKinds: ['pizza', 'restaurant'],
  dinnerAt: 1230,
  events: ['jazz', 'comedy'],
  bars: ['beer'],
  visits: ['museum', 'park'],
  without: ['n3646417565', 'w17'],
  luxury: true,
};

describe('the question in the address', () => {
  it('Given a question with everything picked, When it is written and read again, Then it is the same', () => {
    expect(readDraft(writeDraft(PICKED))).toEqual(PICKED);
  });

  it('Given the form as it opens, When it is written and read again, Then it is the same', () => {
    expect(readDraft(writeDraft(FIRST_DRAFT))).toEqual(FIRST_DRAFT);
  });

  it('Given a question, When it is written, Then the address can be read by a person', () => {
    expect(writeDraft(PICKED)).toEqual({
      city: 'sampletown',
      date: '2027-01-16',
      since: '20:15',
      for: 'trip',
      budget: '350',
      people: '3',
      nights: '4',
      arrive: 'evening',
      leave: 'morning',
      parts: 'lunch,dinner',
      want: 'eat,fun',
      beds: 'hotel,room',
      dinner: 'pizza,restaurant',
      at: '20:30',
      events: 'jazz,comedy',
      bars: 'beer',
      visits: 'museum,park',
      without: 'n3646417565,w17',
      level: 'luxury',
    });
  });

  it('Given an evening, When it is written, Then what only a trip has is not there', () => {
    const written = writeDraft({ ...FIRST_DRAFT, length: 'evening' });

    expect(Object.keys(written).filter(name => written[name] !== undefined)).toEqual([
      'for',
      'budget',
      'people',
      'want',
      'beds',
    ]);
  });

  it('Given somebody who goes home to sleep, When the question is written, Then it says nothing of beds', () => {
    expect(writeDraft({ ...FIRST_DRAFT, sections: ['eat', 'fun'] })['beds']).toBeUndefined();
    expect(writeDraft({ ...FIRST_DRAFT, length: 'day' })['beds']).toBeUndefined();
  });

  it('Given an address that nobody wrote, When it is read, Then the form is as it opens', () => {
    expect(readDraft({})).toEqual(FIRST_DRAFT);
  });

  it('Given an address that makes no sense, When it is read, Then every wrong thing is as the form opens', () => {
    const wrong = {
      city: '../secrets',
      date: '2027-02-30',
      since: '25:00',
      for: 'ever',
      budget: '1e9',
      people: 'two',
      nights: '-1',
      arrive: 'never',
      leave: 'soon',
      parts: 'tea',
      want: '',
      beds: 'tent',
      dinner: 'soup',
      at: 'eight',
      events: 'toString',
      bars: ',,',
      visits: 'constructor',
      without: '../secrets,<b>',
      level: 'high',
    };

    expect(readDraft(wrong)).toEqual(FIRST_DRAFT);
  });

  it('Given numbers beyond the limits, When they are read, Then they are the nearest that can be asked', () => {
    expect(readDraft({ budget: '3', people: '0', nights: '0' })).toMatchObject({ budget: 10, people: 1, nights: 1 });
    expect(readDraft({ budget: '999999999', people: '99', nights: '99' })).toMatchObject({
      budget: 999_999,
      people: MAX_PEOPLE,
      nights: MAX_NIGHTS,
    });
  });

  it('Given a list in another order, When it is read, Then it is in the order of the form, each thing once', () => {
    expect(readDraft({ want: 'fun,eat,fun', events: 'cinema,concert' })).toMatchObject({
      sections: ['eat', 'fun'],
      events: ['concert', 'cinema'],
    });
  });

  it('Given a name that is there twice, When it is read, Then the first one counts', () => {
    expect(paramOf({ n: ['2', '3'] }, 'n')).toBe('2');
    expect(paramOf({ n: [] }, 'n')).toBe('');
  });

  it('Given an address with names that are not ours, When a page passes it on, Then only ours go', () => {
    const address = { city: 'sampletown', budget: '120', n: '2', day: '2027-01-17', from: 'a-friend', since: '' };

    expect(ownParams(address)).toEqual({ city: 'sampletown', budget: '120', n: '2', day: '2027-01-17' });
  });
});
