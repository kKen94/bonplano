import { describe, expect, it } from 'vitest';
import { mayOpen, readRobots } from '../../src/helpers/robots.helper.ts';

const EVERYBODY = ['*'];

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

    expect(readRobots(text, EVERYBODY)).toEqual({
      groups: [
        [
          { allows: false, path: '/search' },
          { allows: true, path: '/search/help' },
        ],
      ],
      delay: 0,
    });
  });

  it.each([
    ['before', 'User-agent: *\nUser-agent: another\nDisallow: /private'],
    ['after', 'User-agent: another\n\n# and\nUser-agent: *\nDisallow: /private'],
  ])('Given a rule for everybody, named %s another program, When it is read, Then it holds', (_, text) => {
    expect(readRobots(text, EVERYBODY).groups).toEqual([[{ allows: false, path: '/private' }]]);
  });

  it('Given a rule before any name, When it is read, Then it is for nobody', () => {
    expect(readRobots('Disallow: /private\nUser-agent: another\nDisallow: /', EVERYBODY).groups).toEqual([]);
  });

  it('Given an empty file, When it is read, Then there are no rules', () => {
    expect(readRobots('', EVERYBODY)).toEqual({ groups: [], delay: 0 });
  });

  it('Given a program with several names, When the rules are read, Then there are the ones of each, or else the ones for everybody', () => {
    const text =
      'User-agent: *\nDisallow: /search\n\nUser-agent: AN-AI\nDisallow: /\n\nUser-agent: an-ai\nAllow: /open';

    expect(readRobots(text, ['*', 'An-AI', 'another']).groups).toEqual([
      [{ allows: false, path: '/search' }],
      [
        { allows: false, path: '/' },
        { allows: true, path: '/open' },
      ],
      [{ allows: false, path: '/search' }],
    ]);
  });

  it('Given sites that ask for a pause, When they are read, Then it is the longest one that holds for the program', () => {
    const text =
      'User-agent: *\nCrawl-delay: 10\nDisallow: /a\n\nUser-agent: an-ai\nCrawl-delay: 20\n\nUser-agent: b\nCrawl-delay: 60';

    expect(readRobots(text, ['*', 'an-ai']).delay).toBe(20);
    expect(readRobots(text, EVERYBODY)).toEqual({ groups: [[{ allows: false, path: '/a' }]], delay: 10 });
    expect(readRobots('User-agent: *\nCrawl-delay: soon', EVERYBODY).delay).toBe(0);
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
    EVERYBODY,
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

  it('Given a site that shuts out one of the names of a program, When it is checked, Then the program stays out', () => {
    const text = 'User-agent: *\nAllow: /\n\nUser-agent: an-ai\nDisallow: /';

    expect(mayOpen('https://a-site.example/', readRobots(text, ['*', 'an-ai']))).toBe(false);
    expect(mayOpen('https://a-site.example/', readRobots(text, EVERYBODY))).toBe(true);
  });
});
