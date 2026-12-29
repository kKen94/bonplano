import { describe, expect, it } from 'vitest';
import { languageIn, timeZoneIn } from '../../src/helpers/areas.helper.ts';
import { area } from '../fixtures/surroundings.fixture.ts';

describe('timeZoneIn', () => {
  it('Given a country with more than one time, When it is asked in a city, Then it is the one of the smallest area', () => {
    const areas = [area({ level: 6 }), area({ timeZone: 'Atlantic/Canary' }), area({ timeZone: 'Europe/Madrid' })];

    expect(timeZoneIn(areas)).toBe('Atlantic/Canary');
  });

  it('Given areas that say nothing of it, When the time of a city is asked, Then it is an error, and not a guess', () => {
    expect(() => timeZoneIn([area()])).toThrow('The map does not say which time it is there.');
  });
});

describe('languageIn', () => {
  it.each([
    ['a part of the country has its own', [area({ level: 6, language: 'de' }), area({ language: 'it' })], 'IT', 'de'],
    ['only the country has it', [area({ level: 6 }), area({ language: 'pt' })], 'PT', 'pt'],
    // Brussels says "fr - nl", and Belgium nothing.
    ['they speak two', [area({ level: 4, language: 'fr - nl' }), area()], 'BE', 'nl'],
    ['nobody says it', [], 'FR', 'fr'],
  ])('Given a city, When %s, Then the language is the right one', (_, areas, country, expected) => {
    expect(languageIn(areas, country)).toBe(expected);
  });
});
