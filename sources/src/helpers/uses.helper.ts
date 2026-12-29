import { type ListedPrice, PURPOSES, type PlaceUse, type Purpose } from 'core';
import { LOCAL_CUISINE } from '../constants/map.ts';
import { SHORTEST_VISIT_MINUTES, USUAL_BAR, USUAL_VISIT_MINUTES } from '../constants/places.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { CityEvidence, NotedEvidence } from '../models/evidence.model.ts';
import type { MapPlace } from '../models/map-place.model.ts';
import type { UseDetails } from '../models/use-details.model.ts';
import { peersFor } from './evidence.helper.ts';
import { qualityAmong } from './quality.helper.ts';
import { priceOf, saidPrice } from './spend.helper.ts';

/**
 * Finds what each place can be proposed for, with its quality, its price and the reasons.
 *
 * @param evidence what was read about the city.
 * @param map the places of the evidence, as OpenStreetMap has them today.
 * @param facts what holds for the whole city.
 * @param today the day of the question, as "2026-12-27".
 * @returns the uses by the id of the place. A place has none when nobody recommends it, or when nobody can even guess
 *   what one spends there.
 */
export function findUses(
  evidence: CityEvidence,
  map: ReadonlyMap<string, MapPlace>,
  facts: CityFacts,
  today: string,
): ReadonlyMap<string, readonly PlaceUse[]> {
  const uses = new Map<string, readonly PlaceUse[]>();

  for (const kind of PURPOSES) {
    const peers = peersFor(kind, evidence, facts, today);
    const priced = peers.flatMap(({ noted, ranked }) => {
      const isTooShort = (noted.minutes ?? USUAL_VISIT_MINUTES) < SHORTEST_VISIT_MINUTES;
      const price = ranked && !isTooShort ? priceOf(kind, { noted, ranked }, peers, { facts, today }) : null;

      return ranked === null || price === null ? [] : [{ noted, ranked, price }];
    });
    const qualityOf = qualityAmong(priced.map(({ ranked: { score } }) => score));

    for (const { noted, price, ranked } of priced) {
      const { certainty, criticisedBy, gemReports, id, knownToVisitorsFrom, prices, recommendedBy, score } = ranked;
      const reasons = { certainty, recommendedBy, criticisedBy, gemReports, prices, knownToVisitorsFrom };
      const lunch = noted.spendAtLunch === undefined ? null : saidPrice(noted.spendAtLunch, facts, today);
      const details = detailsOf(kind, noted, { price, lunch }, map.get(id)?.tags['cuisine']);

      uses.set(id, [...(uses.get(id) ?? []), { ...details, quality: qualityOf(score), reasons }]);
    }
  }

  return uses;
}

function detailsOf(
  kind: Purpose,
  { categories, cuisine, minutes, spend }: NotedEvidence,
  { lunch, price }: { readonly price: ListedPrice; readonly lunch: ListedPrice | null },
  cuisineOnMap: string | undefined,
): UseDetails {
  switch (kind) {
    case 'breakfast':
      return { type: 'breakfast', price };
    case 'bar':
      return { type: 'bar', categories: categories ?? [USUAL_BAR], price };
    case 'visit':
      return { type: 'visit', categories: categories ?? [], minutes: minutes ?? USUAL_VISIT_MINUTES, price };
    default:
      return {
        type: 'meal',
        kind,
        // A pizzeria can be one that also cooks pasta, for the map: for who chose a pizza it is a pizzeria.
        cuisine: kind === 'pizza' ? kind : (cuisine ?? firstCuisine(cuisineOnMap) ?? kind),
        lunch: lunch ?? price,
        // Whoever writes only what lunch costs there speaks of its lunch: nobody knows what its dinner is like.
        dinner: spend === undefined && lunch !== null ? null : price,
      };
  }
}

/** The map lists the cuisines of a place with semicolons, the main one first. */
function firstCuisine(onMap: string | undefined): string | undefined {
  const cuisine = onMap?.split(';')[0]?.trim();

  return cuisine === LOCAL_CUISINE.also ? LOCAL_CUISINE.is : cuisine;
}
