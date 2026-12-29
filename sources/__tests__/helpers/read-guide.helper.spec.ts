import { afterEach, describe, expect, it, vi } from 'vitest';
import { readGuide } from '../../src/helpers/read-guide.helper.ts';
import { onMap } from '../fixtures/city.fixture.ts';
import { HOME, guide, mapOfPages, siteWith, sought } from '../fixtures/guide.fixture.ts';
import { mapWith } from '../fixtures/map.fixture.ts';

const PAGES = {
  '/bologna-1': '2026-01-05',
  '/bologna-2': '2026-01-04',
  '/bologna-3': '2026-01-03',
  '/bologna-4': '2026-01-02',
};

describe('readGuide', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('Given a guide, When it is read, Then there are its articles about the city', async () => {
    const readPage = siteWith({
      '/sitemap.xml': mapOfPages(PAGES),
      '/bologna-1': '<head><title>Le osterie</title></head><p>Da Vito</p>',
      '/bologna-2': '<meta name="robots" content="index, noai"><p>Da Vito</p>',
    });

    const { articles, problems } = await readGuide(readPage, guide(), sought());

    // The second one is not for an AI, and the others are not there.
    expect(articles).toEqual([
      { url: `${HOME}/bologna-1`, title: 'Le osterie', date: null, author: null, text: 'Da Vito' },
    ]);
    expect(problems).toEqual([]);
  });

  it('Given a page that says in the other way that it is reserved, When it is read, Then it is left out', async () => {
    const readPage = siteWith({
      '/sitemap.xml': mapOfPages({ '/bologna-1': '2026-01-05' }),
      '/bologna-1': '<meta name="tdm-reservation" content="1"><p>Da Vito</p>',
    });

    await expect(readGuide(readPage, guide(), sought())).resolves.toEqual({ articles: [], problems: [] });
  });

  it('Given pages that have only the name of a place in their address, When they are read, Then they have to be about the city', async () => {
    const readPage = siteWith({
      '/sitemap.xml': mapOfPages({ '/da-vito': '2026-01-05', '/da-vito-2': '2026-01-04', '/da-vito-3': '2026-01-03' }),
      '/da-vito': '<p>Da Vito, a Catania, ha uno chef di Bologna</p>',
      '/da-vito-2': '<p>Da Vito, via Musolesi 9, Bologna</p>',
      '/da-vito-3': '<head><title>Da Vito (Bologna)</title></head><p>A Bologna si mangia bene</p>',
    });

    const { articles } = await readGuide(readPage, guide(), sought(['Bologna'], mapWith({ n5: onMap('Da Vito') })));

    expect(articles.map(({ url }) => url)).toEqual([`${HOME}/da-vito-2`, `${HOME}/da-vito-3`]);
  });

  it('Given pages that do not answer, When the guide is read, Then it says so and soon leaves the site alone', async () => {
    const broken = new Error('it answers 500');
    const site = { '/bologna-1': broken, '/bologna-2': broken, '/bologna-3': broken, '/bologna-4': '<p>Da Vito</p>' };
    const readPage = vi.fn(siteWith({ '/sitemap.xml': mapOfPages(PAGES), ...site }));

    const { articles, problems } = await readGuide(readPage, guide(), sought());

    expect(articles).toEqual([]);
    expect(problems).toEqual(['Error: it answers 500', 'Error: it answers 500', 'Error: it answers 500']);
    expect(readPage).not.toHaveBeenCalledWith(`${HOME}/bologna-4`, expect.anything());
    // A page that has moved to another site is not of this guide any more.
    expect(readPage).toHaveBeenLastCalledWith(`${HOME}/bologna-3`, { days: 7, publisher: 'a-guide.example' });
  });

  it('Given a site that wants long pauses, When half an hour is over, Then what was read is enough', async () => {
    const site = siteWith({
      '/sitemap.xml': mapOfPages(PAGES),
      '/bologna-1': '<p>Da Vito</p>',
      '/bologna-2': '<p>Oltre</p>',
    });

    vi.useFakeTimers();

    const { articles, problems } = await readGuide(
      (url, how) => {
        vi.advanceTimersByTime(url.endsWith('/bologna-1') ? 30 * 60_000 : 0);

        return site(url, how);
      },
      guide(),
      sought(),
    );

    expect(articles.map(({ text }) => text)).toEqual(['Da Vito']);
    expect(problems).toEqual([]);
  });

  it('Given a map and a page that do not answer, When the guide is read, Then it says both', async () => {
    const readPage = siteWith({
      '/robots.txt': `Sitemap: ${HOME}/broken.xml\nSitemap: ${HOME}/posts.xml`,
      '/broken.xml': new Error('no map'),
      '/posts.xml': mapOfPages(PAGES),
      '/bologna-1': new Error('no page'),
    });

    const { problems } = await readGuide(readPage, guide(), sought());

    expect(problems).toEqual(['Error: no map', 'Error: no page']);
  });
});
