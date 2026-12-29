import { describe, expect, it, vi } from 'vitest';
import { findPages } from '../../src/helpers/find-pages.helper.ts';
import { onMap } from '../fixtures/city.fixture.ts';
import { HOME, guide, mapOfMaps, mapOfPages, siteWith, sought } from '../fixtures/guide.fixture.ts';
import { mapWith } from '../fixtures/map.fixture.ts';

describe('findPages', () => {
  it('Given a guide of a country, When it is searched, Then there are the pages with the city in their address, the newest first', async () => {
    const readPage = siteWith({
      '/sitemap.xml': mapOfPages({
        '/dove-mangiare-a-bologna': '2024-05-01',
        '/bologna/le-osterie': '2026-05-01',
        '/ragu-alla-bolognese': '2026-06-01',
        '/caff%C3%A8-bologna': '2025-05-01',
        '/%E0-bologna': '2023-05-01',
        '/roma': '2026-07-01',
      }),
    });

    await expect(findPages(readPage, guide(), sought())).resolves.toEqual({
      urls: [
        `${HOME}/bologna/le-osterie`,
        `${HOME}/caff%C3%A8-bologna`,
        `${HOME}/dove-mangiare-a-bologna`,
        `${HOME}/%E0-bologna`,
      ],
      maybe: [],
      problems: [],
    });
  });

  it('Given a city with a name of its own in each language, When it is searched, Then every name counts', async () => {
    const readPage = siteWith({
      '/sitemap.xml': mapOfPages({ '/firenze': '2026-01-02', '/in-florence': '2026-01-01' }),
    });

    const { urls } = await findPages(readPage, guide(), sought(['Firenze', 'Florence']));

    expect(urls).toEqual([`${HOME}/firenze`, `${HOME}/in-florence`]);
  });

  it('Given a guide of one city, When it is searched, Then every page is about it', async () => {
    const readPage = siteWith({
      '/sitemap.xml': mapOfPages({ '/le-osterie': '2026-05-01', '/i-musei': '2026-05-01' }),
    });

    const { urls } = await findPages(readPage, guide({ city: 'n1' }), sought());

    expect(urls).toEqual([`${HOME}/le-osterie`, `${HOME}/i-musei`]);
  });

  it('Given a guide of another city, When it is searched, Then only what it writes about this one is', async () => {
    const readPage = siteWith({
      '/sitemap.xml': mapOfPages({ '/le-osterie': '2026-05-01', '/una-gita-a-bologna': '2026-05-01' }),
    });

    const { maybe, urls } = await findPages(readPage, guide({ city: 'n2' }), sought());

    expect([urls, maybe]).toEqual([[`${HOME}/una-gita-a-bologna`], []]);
  });

  it('Given addresses with only the name of a place, When it is searched, Then they are apart, but for the usual words', async () => {
    const numbers = [1, 2, 3, 4, 5, 6];
    const readPage = siteWith({
      '/sitemap.xml': mapOfPages({
        '/bologna/oltre': '2026-05-01',
        '/recensioni/da-vito': '2025-05-01',
        '/news/12-osteria-della-zabariona-vista-da-vicino': '2026-05-01',
        '/a-roma': '2026-05-01',
        ...Object.fromEntries(numbers.map(number => [`/oltre-il-vino-${number}`, '2026-05-01'])),
      }),
    });
    const map = mapWith({
      n5: onMap('Da Vito'),
      n6: onMap('Ristorante Oltre'),
      n7: onMap('Osteria della Zabariona'),
    });

    const { maybe, urls } = await findPages(readPage, guide(), sought(['Bologna'], map));

    expect(urls).toEqual([`${HOME}/bologna/oltre`]);
    expect(maybe).toEqual([`${HOME}/news/12-osteria-della-zabariona-vista-da-vicino`, `${HOME}/recensioni/da-vito`]);
  });

  it('Given maps of maps, When they are searched, Then the newest is read first and the ones without articles are not', async () => {
    const readPage = vi.fn(
      siteWith({
        '/robots.txt': `Sitemap: ${HOME}/index.xml`,
        '/index.xml': mapOfMaps({
          '/posts-1.xml': '2020-01-01',
          '/posts-2.xml': '2026-01-01',
          '/tag-1.xml': '2026-02-01',
        }),
        '/posts-1.xml': mapOfPages({ '/bologna-1': '2020-01-01' }),
        '/posts-2.xml': mapOfPages({ '/bologna-2': '2026-01-01' }),
      }),
    );

    const { urls } = await findPages(readPage, guide(), sought());

    expect(urls).toEqual([`${HOME}/bologna-2`, `${HOME}/bologna-1`]);
    expect(readPage.mock.calls.map(([url]) => url.replace(HOME, ''))).toEqual([
      '/.well-known/tdmrep.json',
      '/robots.txt',
      '/index.xml',
      '/posts-2.xml',
      '/posts-1.xml',
    ]);
    // What has moved to the site of somebody else is not of this guide.
    expect(readPage.mock.calls.every(([, { publisher }]) => publisher === 'a-guide.example')).toBe(true);
  });

  it('Given more maps and pages than one should read, When it is searched, Then it stops', async () => {
    const numbers = Array.from({ length: 750 }, (_, index) => index + 1);
    const maps = Object.fromEntries(numbers.map(number => [`/posts-${number}.xml`, '2026-01-01']));
    const pages: Readonly<Record<string, string>> = Object.fromEntries(
      numbers.map(number => {
        const two = { [`/bologna-${number}`]: '2026-01-01', '/da-vito': '2026-01-02' };

        return [`/posts-${number}.xml`, mapOfPages(two)] as const;
      }),
    );
    const readPage = vi.fn(siteWith({ '/sitemap_index.xml': mapOfMaps(maps), ...pages }));

    const { maybe, urls } = await findPages(readPage, guide(), sought(['Bologna'], mapWith({ n5: onMap('Da Vito') })));

    expect(urls).toHaveLength(600);
    // There is no room for the ones that may be of another town.
    expect(maybe).toEqual([]);
    // The two files that say what a program may do, and 700 maps.
    expect(readPage).toHaveBeenCalledTimes(702);
  });

  it.each([
    ['an ending', '/'],
    ['no ending', ''],
  ])(
    'Given a site with much news and addresses with %s, When it is searched, Then its places are read too',
    async (_, end) => {
      const numbers = Array.from({ length: 700 }, (_page, index) => String(index + 100));
      const news = Object.fromEntries(numbers.map(number => [`/bologna/news/${number}${end}`, '2026-06-01'] as const));
      const places = numbers.slice(0, 50).map(number => [`/bologna/places/${number}${end}`, '2020-01-01'] as const);
      const last = [`/bologna/news/last${end}`, '2026-07-01'] as const;
      const all: Readonly<Record<string, string>> = { ...news, ...Object.fromEntries([...places, last]) };

      const { urls } = await findPages(siteWith({ '/sitemap.xml': mapOfPages(all) }), guide(), sought());

      expect(urls).toHaveLength(600);
      expect(urls[0]).toBe(`${HOME}/bologna/news/last${end}`);
      expect(urls.filter(url => url.includes('/places/'))).toHaveLength(50);
    },
  );

  it('Given a map that does not answer, When it is searched, Then it says so and goes on', async () => {
    const readPage = siteWith({
      '/robots.txt': `Sitemap: ${HOME}/broken.xml\nSitemap: ${HOME}/posts.xml`,
      '/broken.xml': new Error('it answers 500'),
      '/posts.xml': mapOfPages({ '/bologna': '2026-01-01' }),
    });

    await expect(findPages(readPage, guide(), sought())).resolves.toEqual({
      urls: [`${HOME}/bologna`],
      maybe: [],
      problems: ['Error: it answers 500'],
    });
  });

  it('Given a site that refuses, When it is searched, Then it is soon left alone', async () => {
    const readPage = vi.fn(() => Promise.reject(new Error('it answers 403')));

    const { problems, urls } = await findPages(readPage, guide(), sought());

    expect(urls).toEqual([]);
    expect(problems).toHaveLength(3);
    // What it answers about the file of the reservations is not a problem: many sites do not have it.
    expect(readPage).toHaveBeenCalledTimes(4);
  });

  it('Given a map that lists the pages of another site too, When it is searched, Then they are left out', async () => {
    const map = mapOfPages({ '/bologna': '2026-01-01' });
    const readPage = siteWith({
      '/sitemap.xml': map.replace('<url>', '<url><loc>https://another.example/bologna</loc></url><url>'),
    });

    await expect(findPages(readPage, guide(), sought())).resolves.toEqual({
      urls: [`${HOME}/bologna`],
      maybe: [],
      problems: [],
    });
  });

  it.each([
    ['reserves its pages', 1, []],
    ['reserves nothing', 0, [`${HOME}/bologna`]],
  ])(
    'Given a site that %s in the file for the programs, When it is searched, Then it is obeyed',
    async (_, value, expected) => {
      const readPage = siteWith({
        '/.well-known/tdmrep.json': JSON.stringify([{ location: '/', 'tdm-reservation': value }], null, 2),
        '/sitemap.xml': mapOfPages({ '/bologna': '2026-01-01' }),
      });

      const { problems, urls } = await findPages(readPage, guide(), sought());

      expect(urls).toEqual(expected);
      expect(problems).toHaveLength(1 - expected.length);
    },
  );
});
