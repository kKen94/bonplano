import { GUIDE_LIMITS, SITEMAP } from '../constants/guides.ts';
import { DAYS_KEPT, RESERVED } from '../constants/reading.ts';
import type { Guide } from '../models/guide.model.ts';
import type { FoundPages } from '../models/read-guide.model.ts';
import type { Reader } from '../models/reader.model.ts';
import type { SitemapEntry } from '../models/sitemap.model.ts';
import type { SoughtCity } from '../models/sought-city.model.ts';
import type { WrittenNames } from '../models/written-name.model.ts';
import { findNames } from './find-names.helper.ts';
import { namesCity } from './names-city.helper.ts';
import { publisherOf } from './publisher.helper.ts';
import { readSitemap, sitemapsOf } from './sitemap.helper.ts';

/**
 * Finds the pages of a guide that may speak of a city: the ones whose address has its name, or all of them when the
 * guide is about that city alone. A review often has only the name of the place: those are apart.
 *
 * @param readPage reads one page, or gives null when there is nothing for a program. What it throws is a problem.
 */
export async function findPages(
  readPage: Reader['readPage'],
  { city, home }: Pick<Guide, 'city' | 'home'>,
  sought: SoughtCity,
): Promise<FoundPages> {
  // An address can be sold, and lead to the site of somebody else.
  const publisher = publisherOf(home);
  // Some sites refuse whatever begins with a dot: that does not say anything.
  const reservation = await readPage(home + RESERVED.file, { days: DAYS_KEPT.data, publisher }).catch(() => null);

  if (RESERVED.inFile.test(reservation ?? '')) {
    return { urls: [], maybe: [], problems: ['It reserves its pages: it has to go away from the list of the guides.'] };
  }

  const problems: string[] = [];
  const read = async (url: string, days: number): Promise<string> => {
    const text = await readPage(url, { days, publisher }).catch((error: unknown) => {
      problems.push(String(error));

      return null;
    });

    return text ?? '';
  };
  const waiting: SitemapEntry[] = sitemapsOf(home, await read(`${home}/robots.txt`, DAYS_KEPT.data)).map(url => ({
    url,
    date: '',
  }));
  const pages = new Map<string, SitemapEntry>();

  for (let count = 0; count < GUIDE_LIMITS.maps && problems.length < GUIDE_LIMITS.broken; count += 1) {
    const map = waiting.shift();

    if (map === undefined) {
      break;
    }

    const { entries, lists } = readSitemap(await read(map.url, DAYS_KEPT.pages));

    if (lists === 'maps') {
      waiting.unshift(...newestFirst(entries.filter(({ url }) => !SITEMAP.notOfArticles.test(url))));
    } else {
      entries.forEach(entry => pages.set(entry.url, entry));
    }
  }

  // A map can list the pages of other sites, whose conditions nobody has read.
  const its = [...pages.values()].filter(({ url }) => publisherOf(url) === publisher);
  const isAbout = ({ url }: SitemapEntry): boolean => city === sought.id || namesCity(addressOf(url), sought.names);
  const about = someOfEachSection(its.filter(isAbout), GUIDE_LIMITS.pages);
  const others = its.filter(entry => !isAbout(entry));
  const maybe = newestFirst(namingPlaces(others, sought.places)).slice(0, GUIDE_LIMITS.pages - about.length);

  return { urls: newestFirst(about).map(({ url }) => url), maybe: maybe.map(({ url }) => url), problems };
}

/** The newest pages, but in turn from every section of the site: its news would leave no room for its places. */
function someOfEachSection(entries: readonly SitemapEntry[], most: number): readonly SitemapEntry[] {
  // "/bologna/places/a-bar/" is in "/bologna/places/" too.
  const sections = Map.groupBy(newestFirst(entries), ({ url }) => new URL('.', url.replace(/\/$/, '')).pathname);
  const inTurn = [...sections.values()].flatMap(section => section.map((entry, turn) => ({ entry, turn })));

  return inTurn
    .sort((one, other) => one.turn - other.turn)
    .slice(0, most)
    .map(({ entry }) => entry);
}

function newestFirst(entries: readonly SitemapEntry[]): readonly SitemapEntry[] {
  return [...entries].sort((one, other) => (one.date < other.date ? 1 : one.date > other.date ? -1 : 0));
}

/** The pages with the name of a place in their address, but for the names that many have: they are words like the others. */
function namingPlaces(entries: readonly SitemapEntry[], places: WrittenNames): readonly SitemapEntry[] {
  const named = entries.flatMap(entry => {
    return findNames(addressOf(entry.url), places).map(({ name }) => ({ entry, name: name.words.join(' ') }));
  });
  const few = [...Map.groupBy(named, ({ name }) => name).values()].filter(its => its.length <= GUIDE_LIMITS.sameName);

  return [...new Set(few.flat().map(({ entry }) => entry))];
}

/** Without its site. An address writes "é" as "%C3%A9", and sometimes it writes it wrong. */
function addressOf(url: string): string {
  const { pathname } = new URL(url);

  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}
