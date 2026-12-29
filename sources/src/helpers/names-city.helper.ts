import { lettersOf } from 'core';

/** Tells whether something has the name of a city: "bologna/dove-mangiare" has it, and "ragu-alla-bolognese" does not. */
export function namesCity(text: string, names: readonly string[]): boolean {
  return names.some(name => around(text, name).length > 1);
}

/**
 * Tells whether a page is about somewhere in a city. A chef who was born there, or a dish that comes from there, are not
 * enough: the page has to name the city twice, or after a number, as an address does.
 */
export function isInCity(text: string, names: readonly string[]): boolean {
  return names.some(name => {
    const [before = '', ...others] = around(text, name);

    return others.length > 1 || (others.length === 1 && /\d$/.test(before));
  });
}

/** What is between a name and the next one, in plain letters. */
function around(text: string, name: string): readonly string[] {
  return ` ${lettersOf(text)} `.split(` ${lettersOf(name)} `);
}
