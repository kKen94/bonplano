import { type PlaceEvidence, type Purpose, rankPlaces } from 'core';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { CityEvidence, NotedEvidence } from '../models/evidence.model.ts';
import type { Peer } from '../models/peer.model.ts';

/**
 * Compares the places that were read about for one thing.
 *
 * @param kind what they are recommended for: a bar is not compared with a trattoria, not even when it is one too.
 * @param today the day of the question, as "2026-12-27".
 * @returns all of them. The ones that nobody recommends have no rank.
 */
export function peersFor(
  kind: Purpose,
  { pages, places }: CityEvidence,
  { visitorGuides }: CityFacts,
  today: string,
): readonly Peer[] {
  const noted = places.flatMap(({ evidence, id }) => {
    const its = evidence[kind];

    return its === undefined ? [] : [{ id, noted: its }];
  });
  const ranked = rankPlaces(
    noted.map(({ id, noted: its }) => toEvidence(id, its, pages)),
    { today, visitorGuides: kind === 'visit' ? visitorGuides.visit : visitorGuides.food },
  );
  const byId = new Map(ranked.map(place => [place.id, place]));

  return noted.map(({ id, noted: its }) => ({ noted: its, ranked: byId.get(id) ?? null }));
}

function toEvidence(
  id: string,
  { gemReports, prices, voices }: NotedEvidence,
  pages: CityEvidence['pages'],
): PlaceEvidence {
  return {
    id,
    voices: voices.map(({ by, opinion, praises, url }) => {
      const { author, date } = pages[url] ?? {};

      return {
        publisher: by ?? publisherOf(url),
        author: author ?? null,
        url,
        date: date ?? null,
        opinion,
        praises: praises ?? [],
      };
    }),
    gemReports: gemReports ?? [],
    prices: prices ?? [],
  };
}

/** Who publishes a page: "https://www.dissapore.com/trattorie/…" is of dissapore.com. */
function publisherOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}
