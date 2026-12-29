import type { WorldCity } from 'core';
import { describe, expect, it } from 'vitest';
import { folderOf, whichCity } from '../../src/helpers/which-city.helper.ts';

const FLORENCE: WorldCity = { id: 'n1', name: 'Firenze', names: { en: 'Florence' }, country: 'IT', people: 382_808 };
const AQUILA: WorldCity = { id: 'n2', name: "L'Aquila", country: 'IT' };
const WORLD: readonly WorldCity[] = [
  FLORENCE,
  AQUILA,
  { id: 'n3', name: 'Ravenna', country: 'IT', people: 38_088 },
  { id: 'n4', name: 'Ravenna', country: 'US', near: 'Akron' },
];

describe('whichCity', () => {
  it.each([
    ['its name', 'firenze', FLORENCE],
    ['the name that others give it', 'Florence', FLORENCE],
    ['its name in letters alone', 'l aquila', AQUILA],
    ['its id', 'n2', AQUILA],
  ])('Given %s, When a city is looked for, Then it is that one', (_, asked, expected) => {
    expect(whichCity(WORLD, asked)).toBe(expected);
  });

  it('Given a name that two cities have, When it is looked for, Then somebody has to say which', () => {
    expect(() => whichCity(WORLD, 'ravenna')).toThrow(
      'There are 2 cities called "ravenna". Write the id of the one you want:\n' +
        '- n3: Ravenna, IT, 38088 people\n' +
        '- n4: Ravenna, US, near Akron',
    );
  });

  it('Given a name that no city has, When it is looked for, Then it is an error', () => {
    expect(() => whichCity(WORLD, 'Atlantis')).toThrow('No city of data/world.json is called "Atlantis".');
  });
});

describe('folderOf', () => {
  it.each([
    ['the name that others give it', FLORENCE, 'florence'],
    ['its own name, without what an address cannot have', AQUILA, 'l-aquila'],
    ['its id, when its name is in other letters', { id: 'n5', name: 'Καρδίτσα', country: 'GR' }, 'n5'],
  ])('Given a city, When its folder is named, Then it is %s', (_, city, expected) => {
    expect(folderOf(city)).toBe(expected);
  });
});
