import { describeQuestion, sayMinutes } from '@/helpers/question-words.helper';
import i18n from '@/i18n';
import { cityData, question } from '../fixtures/question.fixture';

describe('a question in one line', () => {
  it.each([
    ['en', {}, 'Sampletown, Sat, Jan 16, for 2'],
    ['en', { people: 1, length: 'day' as const }, 'Sampletown, Sat, Jan 16, for one'],
    ['en', { length: 'trip' as const, nights: 2 }, 'Sampletown, Sat, Jan 16 to Mon, Jan 18, for 2'],
    ['it', { length: 'trip' as const, nights: 2 }, 'Sampletown, sab 16 gen'],
  ])('Given the language "%s" and %j, When it is said, Then it is: %s', (language, changes, expected) => {
    const asked = { question: question(changes), data: cityData() };

    expect(describeQuestion(asked, i18n.getFixedT(language), language)).toContain(expected);
  });
});

describe('how much earlier', () => {
  it.each([
    [30, 'half an hour'],
    [60, 'an hour'],
    [45, '45 minutes'],
  ])('Given %i minutes, When they are said, Then it is as one says them: %s', (minutes, expected) => {
    expect(sayMinutes(minutes, i18n.t)).toBe(expected);
  });
});
