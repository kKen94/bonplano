import { eventInASentence, nameOf, titleOf, wordOf } from '@/helpers/plan-words.helper';
import i18n from '@/i18n';
import { COMEDY, MARKET, PHOTOGRAPHS, QUARTET, TRATTORIA } from '../fixtures/city.fixture';
import { bar, bestPlan, breakfast, dinner, event, lunch, plannedDay, tripPlan, visit } from '../fixtures/plans.fixture';
import { cityData } from '../fixtures/question.fixture';

const { t } = i18n;

describe('the word for a stop', () => {
  it.each([
    ['a breakfast', breakfast(), 'kind.breakfast'],
    ['a trattoria', dinner(), 'cuisine.regional'],
    ['a pizzeria, whatever its cuisine is called', lunch(), 'kind.pizza'],
    ['street food with a name', lunch({ kind: 'street-food', cuisine: 'sandwich' }), 'cuisine.sandwich'],
    ['a cuisine without a word', dinner({ cuisine: 'martian' }), 'kind.restaurant'],
    ['a cuisine called as something of the language', dinner({ cuisine: 'toString' }), 'kind.restaurant'],
    ['a museum', visit(), 'kind.museum'],
    ['a visit without a word', visit({ categories: ['tunnel'] }), 'kind.visit'],
    ['a bar with two categories, the first without a word', bar({ categories: ['wine', 'beer'] }), 'kind.beer'],
    ['a bar without a word', bar({ categories: [] }), 'kind.bar'],
    ['a concert', event(), 'kind.concert'],
    ['an event without a word', event({ categories: ['parade'] }), 'kind.event'],
  ])('Given %s, When its word is looked for, Then it is one that the texts have', (_, place, expected) => {
    expect(wordOf(place)).toBe(expected);
  });
});

describe('an event in a sentence', () => {
  it.each([
    ['a concert', QUARTET, 'the concert'],
    ['a comedy night', COMEDY, 'the show'],
    ['a film', { ...QUARTET, categories: ['open-air', 'cinema'] }, 'the film'],
    ['a market', MARKET, 'the event'],
    ['an exhibition', PHOTOGRAPHS, 'the event'],
    ['something that is not an event', TRATTORIA, 'the event'],
  ])('Given %s, When it is said, Then it is as one says it', (_, listed, expected) => {
    expect(t(eventInASentence(listed))).toBe(expected);
  });
});

describe('the name of a stop', () => {
  it('Given a place, When it is named, Then it is with its own name', () => {
    expect(nameOf(dinner(), cityData(), t)).toBe('Trattoria Alfa');
  });

  it('Given somewhere to sleep, When it is named, Then it says what it is and where', () => {
    expect(nameOf({ type: 'stay', id: 'flat' }, cityData(), t)).toBe('Whole place, Centre');
    expect(nameOf({ type: 'stay', id: 'guesthouse' }, cityData(), t)).toBe('B&B, Centre');
    expect(nameOf({ type: 'stay', id: 'room' }, cityData(), t)).toBe('Room in someone’s home, Centre');
  });

  it('Given an id that the city does not list, When it is named, Then it is a mistake, and not an empty line', () => {
    expect(() => nameOf(dinner({ id: 'nowhere' }), cityData(), t)).toThrow('The city lists nothing under "nowhere".');
  });
});

describe('the title of a plan', () => {
  it('Given an evening, When it is titled, Then it is what one does, in order', () => {
    expect(titleOf(bestPlan(), cityData(), t)).toBe('Local cooking + concert');
  });

  it('Given more kinds of place than fit, When it is titled, Then there are the best three, in their order', () => {
    const day = plannedDay([
      breakfast({ quality: 100 }),
      visit({ quality: 60 }),
      lunch({ quality: 90 }),
      event({ quality: 95 }),
      dinner({ quality: 91 }),
    ]);

    expect(titleOf(tripPlan([day]), cityData(), t)).toBe('Pizza + concert + local cooking');
  });

  it('Given two of the same kind, When it is titled, Then it is said once', () => {
    const days = [plannedDay([dinner()]), plannedDay([dinner({ id: 'osteria' })])];

    expect(titleOf(tripPlan(days), cityData(), t)).toBe('Local cooking');
  });

  it('Given breakfasts alone, When it is titled, Then it is a breakfast', () => {
    expect(titleOf(tripPlan([plannedDay([breakfast()])]), cityData(), t)).toBe('Breakfast');
  });

  it('Given only a bed, When it is titled, Then it is the bed', () => {
    const { stay } = bestPlan();

    expect(titleOf(tripPlan([], { stay }), cityData(), t)).toBe('Whole place, Centre');
  });
});
