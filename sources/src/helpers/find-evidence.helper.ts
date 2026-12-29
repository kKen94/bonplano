import type { CityFacts } from '../models/city-facts.model.ts';
import type { EvidenceTools } from '../models/evidence-tools.model.ts';
import type { NotedPlace } from '../models/evidence.model.ts';
import type { FoundEvidence } from '../models/found-evidence.model.ts';
import type { Guide } from '../models/guide.model.ts';
import type { ReadGuide } from '../models/read-guide.model.ts';
import { whatCanBeGem } from './around.helper.ts';
import { askSpends } from './ask-spends.helper.ts';
import { partByFame } from './fame.helper.ts';
import { judgeMentions } from './judge.helper.ts';
import { askMap } from './map.helper.ts';
import { findMentions } from './mentions.helper.ts';
import { noteJudged } from './note-judged.helper.ts';
import { readGuide } from './read-guide.helper.ts';
import { withoutTwins } from './twins.helper.ts';
import { writtenNames } from './written-names.helper.ts';

/**
 * Reads what the guides say of a city that nobody has to know: finds their pages, the places of the map that they name,
 * and what they think of each.
 *
 * @param guides all the ones that are known: only the ones of its country are read.
 * @param today what a page with no date is dated.
 */
export async function findEvidence(
  city: Pick<CityFacts, 'alsoCalled' | 'center' | 'country' | 'currency' | 'language' | 'name' | 'onMap' | 'reachKm'>,
  guides: readonly Guide[],
  { ai, reader, readerOf }: EvidenceTools,
  today: string,
): Promise<FoundEvidence> {
  const map = withoutTwins(whatCanBeGem((await askMap(reader, city, [])).places, []), new Set());
  // The ones about another city too: they write of the towns around it.
  const its = guides.filter(guide => guide.country === city.country);
  const names = [city.name, ...(city.alsoCalled ?? [])];
  const places = writtenNames(map, names);
  const sought = { id: city.onMap, names, places };
  const read = await Promise.all(its.map(guide => readGuide(readerOf().readPage, guide, sought)));
  const mentions = findMentions(
    read.flatMap(({ articles }) => articles),
    places,
    map,
  );
  const { known, toAsk } = partByFame(mentions, its, map);
  const judged = await judgeMentions(ai, toAsk, city.name);
  const priced = await askSpends(ai, judged.mentions, city, today);
  const left = judged.left + priced.left;
  const evidence = noteJudged(priced.mentions, known, map);

  return {
    evidence: left > 0 ? null : evidence,
    text: [
      `## ${city.name}`,
      '',
      `${map.size} places on the map, and ${mentions.length} times that a page names one.`,
      ...its.map(({ site }, index) => tellGuide(site, read[index])),
      '',
      left > 0
        ? `The AI has answered enough for today: ${left} questions are left for tomorrow, and maybe others after them.`
        : `${evidence.places.length} places have an opinion, and ${evidence.places.filter(hasPrice).length} of them a price.`,
      '',
    ].join('\n'),
  };
}

function hasPrice({ evidence }: NotedPlace): boolean {
  return Object.values(evidence).some(({ spend }) => spend !== undefined);
}

function tellGuide(site: string, { articles, problems }: ReadGuide = { articles: [], problems: [] }): string {
  return [`- ${site}: ${articles.length} pages`, ...problems.map(problem => `  - ${problem}`)].join('\n');
}
