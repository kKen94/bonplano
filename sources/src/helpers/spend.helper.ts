import { type ListedPrice, type Purpose, valueForMoney } from 'core';
import { MIN_SPENDS_TO_GUESS } from '../constants/places.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { NotedSpend } from '../models/evidence.model.ts';
import type { Peer, RecommendedPeer } from '../models/peer.model.ts';
import { median, toHalves } from './statistics.helper.ts';

/** The price that a page says, brought to today: as long as prices are the same, it stays as it is written. */
export function saidPrice(
  { amount, date, of, url }: NotedSpend,
  { restaurantPrices }: Pick<CityFacts, 'restaurantPrices'>,
  today: string,
): ListedPrice {
  const change = levelOf(today, restaurantPrices) / levelOf(date, restaurantPrices);
  const now = change === 1 ? amount : toHalves(amount * change);

  return { amount: now, estimated: false, of: of ?? null, url: url ?? null, date };
}

/**
 * Tells what one spends in a place that somebody recommends.
 *
 * @param kind what it is recommended for.
 * @param place the place, with its prices beside the usual ones.
 * @param peers the places it is compared with, itself among them.
 * @returns what a page says or, when none does, as much as in the place in the middle of its kind: less when what is on
 *   its menu costs less than elsewhere. When too few pages say it of its kind, such as the pubs, it is compared with all
 *   of them, such as the bars, and then with the other cities. Null when nobody knows what is usual there either.
 */
export function priceOf(
  kind: Purpose,
  { noted, ranked }: RecommendedPeer,
  peers: readonly Peer[],
  { facts, today }: { readonly facts: Pick<CityFacts, 'restaurantPrices' | 'usualSpends'>; readonly today: string },
): ListedPrice | null {
  if (noted.spend !== undefined) {
    return saidPrice(noted.spend, facts, today);
  }

  const amountsOf = (some: readonly Peer[]): readonly number[] =>
    some.flatMap(({ noted: { spend } }) => (spend === undefined ? [] : [saidPrice(spend, facts, today).amount]));
  // A museum is compared with the museums, and not with the parks.
  const ofItsKind = amountsOf(peers.filter(peer => peer.noted.categories?.[0] === noted.categories?.[0]));
  const known = ofItsKind.length < MIN_SPENDS_TO_GUESS ? amountsOf(peers) : ofItsKind;
  const elsewhere = facts.usualSpends?.[kind];
  const usualElsewhere = elsewhere === undefined ? null : saidPrice(elsewhere, facts, today).amount;
  const usual = known.length < MIN_SPENDS_TO_GUESS ? usualElsewhere : median(known);

  if (usual === null) {
    return null;
  }

  return {
    amount: toHalves(usual / valueForMoney(ranked.prices, today)),
    estimated: true,
    of: null,
    url: null,
    date: null,
  };
}

/** How high prices are in the year of a date. A year that nobody has written counts as the nearest one. */
function levelOf(date: string, { byYear }: CityFacts['restaurantPrices']): number {
  const year = Number(date.slice(0, 4));
  // When nobody knows how prices changed, all the years are alike.
  const [[, level] = ['', 1]] = Object.entries(byYear).sort(([one], [other]) => {
    return Math.abs(Number(one) - year) - Math.abs(Number(other) - year);
  });

  return level;
}
