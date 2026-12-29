import { USE_SAID } from '../constants/judging.ts';
import type { CityEvidence, NotedEvidence, NotedPlace, NotedSpend } from '../models/evidence.model.ts';
import type { JudgedMention } from '../models/judged.model.ts';
import type { MapPlace } from '../models/map-place.model.ts';
import type { Mention } from '../models/mention.model.ts';
import { byVoice } from './by-voice.helper.ts';
import { categoriesOf } from './categories.helper.ts';
import { useOnMap } from './use-on-map.helper.ts';

/**
 * Writes down what the guides say of a city, in the form in which somebody would note it by hand.
 *
 * @param known where the guides for visitors name a place: it counts only for the ones that somebody has an opinion of.
 * @param map the places that were looked for.
 */
export function noteJudged(
  judged: readonly JudgedMention[],
  known: readonly Mention[],
  map: ReadonlyMap<string, MapPlace>,
): CityEvidence {
  const pages: Record<string, CityEvidence['pages'][string]> = {};
  const places = new Map<string, NotedPlace>();
  const spends = lastSpends(judged);

  for (const { mention, opinion, use } of judged) {
    const { article, name, place: id } = mention;
    const purpose = USE_SAID[use] ?? (use === 'unknown' ? useOnMap(map.get(id)) : undefined);

    if (purpose === undefined) {
      continue;
    }

    const place = places.get(id) ?? { id, name, evidence: {} };
    const noted: NotedEvidence = place.evidence[purpose] ?? { voices: [], ...categoriesOf(purpose, map.get(id)) };
    const voices = [...noted.voices, { url: article.url, opinion }];
    const spend = spends.get(`${id} ${purpose}`);
    const evidence = { ...noted, voices, ...(spend === undefined ? {} : { spend }) };

    places.set(id, { ...place, evidence: { ...place.evidence, [purpose]: evidence } });
    pages[article.url] = pageOf(article);
  }

  for (const [{ article, place: id }] of byVoice(known)) {
    const place = places.get(id);

    if (place !== undefined) {
      places.set(id, { ...place, evidence: withNeutral(place.evidence, article.url) });
      pages[article.url] = pageOf(article);
    }
  }

  return { pages, places: [...places.values()], leftOut: [] };
}

/** What one spends in each place, by what one goes there for: as the last page says, and one with no date may be old. */
function lastSpends(judged: readonly JudgedMention[]): ReadonlyMap<string, NotedSpend> {
  const dayOf = ({ mention: { article } }: JudgedMention): string => article.date ?? '';
  const oldestFirst = [...judged].sort((one, other) => (dayOf(one) < dayOf(other) ? -1 : 1));

  return new Map(
    oldestFirst.flatMap(({ mention: { place }, spend, use }) => {
      return spend === undefined ? [] : [[`${place} ${USE_SAID[use]}`, spend] as const];
    }),
  );
}

function pageOf({ author, date }: Mention['article']): CityEvidence['pages'][string] {
  return { ...(author === null ? {} : { author }), ...(date === null ? {} : { date }) };
}

function withNeutral(evidence: NotedPlace['evidence'], url: string): NotedPlace['evidence'] {
  return Object.fromEntries(
    Object.entries(evidence).map(([purpose, noted]) => {
      return [purpose, { ...noted, voices: [...noted.voices, { url, opinion: 'neutral' }] }];
    }),
  );
}
