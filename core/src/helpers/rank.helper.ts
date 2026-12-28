import { CERTAIN_ABOVE, KNOWN_TO_ALL_VISITORS, ODDS_BEFORE_ANY_VOICE, ODDS_PER_VOICE } from '../constants.ts';
import type { PlaceEvidence } from '../models/place-evidence.model.ts';
import type { ComparedPrice } from '../models/price.model.ts';
import type { Certainty, RankedPlace } from '../models/ranked-place.model.ts';
import type { RankingContext } from '../models/ranking-context.model.ts';
import type { Voice } from '../models/voice.model.ts';
import { gemReportsWeight } from './gem-report.helper.ts';
import { comparePrices, valueForMoney } from './price.helper.ts';
import { independentVoices, voiceWeight } from './voice.helper.ts';

/**
 * Puts places in order, the hidden gems first: how good they look, by how much less than usual they cost, by how little
 * the visitors know them.
 *
 * @param places places that can stand in for one another: trattorias with trattorias, in one city. The ones that nobody
 *   recommends are useful too, because their prices tell what is usual.
 * @param context the day of the question, and which publishers write for visitors.
 * @returns the places that a site recommends or somebody reports, unless they are criticised as much as praised, each
 *   with its reasons.
 */
export function rankPlaces(places: readonly PlaceEvidence[], context: RankingContext): RankedPlace[] {
  const prices = comparePrices(places);

  return places
    .map(place => rankPlace(place, prices.get(place.id) ?? [], context))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
}

function rankPlace(
  { id, voices, gemReports }: PlaceEvidence,
  prices: readonly ComparedPrice[],
  { today, visitorGuides }: RankingContext,
): RankedPlace {
  const localVoices = independentVoices(
    voices.filter(({ publisher }) => !visitorGuides.includes(publisher)),
    today,
  );
  const recommendedBy = localVoices.filter(({ opinion }) => opinion === 'for');
  const criticisedBy = localVoices.filter(({ opinion }) => opinion === 'against');
  const knownToVisitorsFrom = visitorGuides.filter(guide => voices.some(({ publisher }) => publisher === guide));

  const praise = totalWeight(recommendedBy, today) + gemReportsWeight(gemReports, today);
  const criticism = totalWeight(criticisedBy, today);
  const odds = praise > criticism ? ODDS_BEFORE_ANY_VOICE * ODDS_PER_VOICE ** (praise - criticism) : 0;
  const fame = knownToVisitorsFrom.length / Math.max(1, visitorGuides.length);

  return {
    id,
    score: (odds / (1 + odds)) * valueForMoney(prices, today) * KNOWN_TO_ALL_VISITORS ** fame,
    certainty: certaintyOf(praise + criticism),
    recommendedBy,
    criticisedBy,
    gemReports: gemReports.length,
    prices,
    knownToVisitorsFrom,
  };
}

function totalWeight(voices: readonly Voice[], today: string): number {
  return voices.reduce((sum, voice) => sum + voiceWeight(voice, today), 0);
}

function certaintyOf(evidence: number): Certainty {
  if (evidence > CERTAIN_ABOVE.high) {
    return 'high';
  }

  return evidence > CERTAIN_ABOVE.medium ? 'medium' : 'low';
}
