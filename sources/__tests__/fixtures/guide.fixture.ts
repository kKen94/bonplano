import { writtenNames } from '../../src/helpers/written-names.helper.ts';
import type { Guide } from '../../src/models/guide.model.ts';
import type { MapPlace } from '../../src/models/map-place.model.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import type { SoughtCity } from '../../src/models/sought-city.model.ts';
import { TODAY } from './city.fixture.ts';

export const HOME = 'https://a-guide.example';

export function guide(changes: Partial<Guide> = {}): Guide {
  return {
    site: 'a-guide.example',
    home: HOME,
    country: 'IT',
    city: null,
    forVisitors: [],
    conditions: { url: null, date: TODAY },
    ...changes,
  };
}

/** Bologna, or a city with the names and the places that a test needs. */
export function sought(
  names: readonly string[] = ['Bologna'],
  map: ReadonlyMap<string, MapPlace> = new Map(),
): SoughtCity {
  return { id: 'n1', names, places: writtenNames(map, names) };
}

/** A site: what is at each address, or what goes wrong there. Where nothing is written there is nothing to read. */
export function siteWith(pages: Readonly<Record<string, string | Error>>): Reader['readPage'] {
  return url => {
    const page = pages[url.replace(HOME, '')] ?? null;

    return page instanceof Error ? Promise.reject(page) : Promise.resolve(page);
  };
}

/** A map of the pages of the site, each with the day it changed. */
export function mapOfPages(pages: Readonly<Record<string, string>>): string {
  const entries = Object.entries(pages).map(([path, date]) => {
    return `<url><loc>${HOME}${path}</loc><lastmod>${date}</lastmod></url>`;
  });

  return `<urlset>${entries.join('')}</urlset>`;
}

/** A map of other maps of the site. */
export function mapOfMaps(maps: Readonly<Record<string, string>>): string {
  const entries = Object.entries(maps).map(([path, date]) => {
    return `<sitemap><loc>${HOME}${path}</loc><lastmod>${date}</lastmod></sitemap>`;
  });

  return `<sitemapindex>${entries.join('')}</sitemapindex>`;
}
