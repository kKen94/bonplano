import { describe, expect, it } from 'vitest';
import { readSitemap, sitemapsOf } from '../../src/helpers/sitemap.helper.ts';
import { HOME, mapOfMaps, mapOfPages } from '../fixtures/guide.fixture.ts';

describe('readSitemap', () => {
  it('Given a map of pages, When it is read, Then there are their addresses and days', () => {
    expect(readSitemap(mapOfPages({ '/one': '2026-12-01T10:00:00+01:00', '/two': '2025-03-04' }))).toEqual({
      lists: 'pages',
      entries: [
        { url: `${HOME}/one`, date: '2026-12-01' },
        { url: `${HOME}/two`, date: '2025-03-04' },
      ],
    });
  });

  it('Given a map of maps, When it is read, Then it says so', () => {
    expect(readSitemap(mapOfMaps({ '/posts-1.xml': '2026-12-01' }))).toEqual({
      lists: 'maps',
      entries: [{ url: `${HOME}/posts-1.xml`, date: '2026-12-01' }],
    });
  });

  it('Given addresses written in other ways, When they are read, Then only the good ones are there', () => {
    const map = [
      '<url><loc><![CDATA[ https://a-guide.example/a?b=1&amp;c=2 ]]></loc></url>',
      '<url><loc>/without-a-site</loc></url>',
      '<url><priority>1</priority></url>',
    ];

    expect(readSitemap(map.join('\n')).entries).toEqual([{ url: `${HOME}/a?b=1&c=2`, date: '' }]);
  });

  it('Given something else, When it is read, Then there is nothing', () => {
    expect(readSitemap('')).toEqual({ lists: 'pages', entries: [] });
  });
});

describe('sitemapsOf', () => {
  it('Given a robots.txt that says where the maps are, When it is read, Then they are the ones', () => {
    const robots = `User-agent: *\r\nDisallow:\r\nSitemap: ${HOME}/news.xml\r\nsitemap: ${HOME}/posts.xml\r\n`;

    expect(sitemapsOf(HOME, robots)).toEqual([`${HOME}/news.xml`, `${HOME}/posts.xml`]);
  });

  it.each(['', 'Sitemap: /sitemap.xml'])(
    'Given a robots.txt with "%s", When it is read, Then they are the usual ones',
    robots => {
      expect(sitemapsOf(HOME, robots)).toEqual([
        `${HOME}/sitemap_index.xml`,
        `${HOME}/sitemap.xml`,
        `${HOME}/wp-sitemap.xml`,
      ]);
    },
  );
});
