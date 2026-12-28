import { describe, expect, it } from 'vitest';
import { mayOpen, readRobots } from '../../src/helpers/robots.helper.ts';

describe('readRobots', () => {
  it('Given rules for everybody and for others, When they are read, Then there are the ones for everybody', () => {
    const text = [
      'User-agent: a-search-engine',
      'Disallow: /',
      '',
      '# everybody else',
      'User-Agent: *',
      'Disallow: /search  # slow',
      'Allow: /search/help',
      'Disallow:',
      'Sitemap: https://a-site.example/sitemap.xml',
      '',
      'User-agent: another',
      'Disallow: /',
    ].join('\r\n');

    expect(readRobots(text)).toEqual([
      { allows: false, path: '/search' },
      { allows: true, path: '/search/help' },
    ]);
  });

  it.each([
    ['before', 'User-agent: *\nUser-agent: another\nDisallow: /private'],
    ['after', 'User-agent: another\nUser-agent: *\nDisallow: /private'],
  ])('Given a rule for everybody, named %s another program, When it is read, Then it holds', (_, text) => {
    expect(readRobots(text)).toEqual([{ allows: false, path: '/private' }]);
  });

  it('Given a rule before any name, When it is read, Then it is for nobody', () => {
    expect(readRobots('Disallow: /private\nUser-agent: another\nDisallow: /')).toEqual([]);
  });

  it('Given an empty file, When it is read, Then there are no rules', () => {
    expect(readRobots('')).toEqual([]);
  });
});

describe('mayOpen', () => {
  const rules = readRobots(
    [
      'User-agent: *',
      'Disallow: /events/',
      'Allow: /events/2027',
      'Disallow: /*/map',
      'Disallow: /*.pdf$',
      'Disallow: /old',
      'Allow: /old',
      'Disallow: /find?',
    ].join('\n'),
  );

  it.each([
    ['no rule speaks of', '/about', true],
    ['is closed', '/events/today', false],
    ['a longer rule opens', '/events/2027/concert', true],
    ['is closed whatever comes before', '/it/map', false],
    ['ends as a closed one does', '/menu.pdf', false],
    ['only starts as a closed one does', '/menu.pdf.html', true],
    ['two equal rules contend', '/old/news', true],
    ['is closed for what it asks', '/find?q=jazz', false],
    ['is open when it asks nothing', '/find', true],
  ])('Given an address that %s (%s), When it is checked, Then the answer is %s', (_, path, expected) => {
    expect(mayOpen(`https://a-site.example${path}`, rules)).toBe(expected);
  });
});
