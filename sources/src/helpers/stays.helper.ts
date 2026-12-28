import type { ListedStay } from 'core';
import { GOOD_STAY, PRICE_MODEL, STAYS_KEPT } from '../constants.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { Listing } from '../models/listing.model.ts';
import type { PriceModel } from '../models/price-model.model.ts';
import type { ScoredStay } from '../models/scored-stay.model.ts';
import { daysBetween } from './date.helper.ts';
import { kmBetween } from './distance.helper.ts';
import { effectOf, fitPriceModel } from './price-model.helper.ts';
import { qualityAmong } from './quality.helper.ts';

/**
 * Chooses the beds worth proposing: the best reviewed for what they cost, some for every budget and every group.
 *
 * @param listings all the beds of the city, each with the price of some nights.
 * @param facts where the city is.
 * @param date the day the list was made, as "2026-09-19".
 */
export function listStays(listings: readonly Listing[], facts: CityFacts, date: string): readonly ListedStay[] {
  const short = listings.filter(({ nights }) => nights <= PRICE_MODEL.longestStay);
  const model = fitPriceModel(short.map(listing => ({ price: listing.price, features: featuresOf(listing) })));
  const kept = bestOfEveryBand(
    scoreStays(
      short.filter(listing => isGood(listing, facts, date)),
      model,
    ),
  );
  const qualityOf = qualityAmong(kept.map(({ score }) => score));

  return kept.map(({ listing, price, score }) => {
    const { area, id, kind, minNights, position, rating, reviews, sleeps, url } = listing;
    const quality = qualityOf(score);

    return { id, url, area, position, kind, sleeps, minNights, price, quality, rating, reviews };
  });
}

/** What may explain a price, always in this order: a fair fills a week, and a party a weekend. */
function featuresOf({ area, from, kind, nights, sleeps }: Listing): readonly string[] {
  const day = daysBetween(PRICE_MODEL.firstMonday, from);
  const isWeekend = [4, 5].includes(day % 7);

  return [
    `${kind} ${Math.min(sleeps, PRICE_MODEL.mostSleeps)}`,
    area,
    `${Math.floor(day / 7)} ${isWeekend ? 'weekend' : 'week'}`,
    String(Math.min(nights, PRICE_MODEL.mostNights)),
  ];
}

function isGood(listing: Listing, { center, reachKm }: CityFacts, date: string): boolean {
  const { lastReview, licence, minNights, position, reviews } = listing;

  return (
    // The law wants a code on every ad: whoever does not have it may not be allowed to let that bed.
    licence !== '' &&
    minNights <= GOOD_STAY.minNights &&
    reviews >= GOOD_STAY.reviews &&
    daysBetween(lastReview, date) <= GOOD_STAY.daysSinceReview &&
    kmBetween(position, center) <= reachKm
  );
}

function scoreStays(listings: readonly Listing[], model: PriceModel): readonly ScoredStay[] {
  const priced = listings
    .map(listing => ({ listing, ...usualNight(listing, model) }))
    .filter(({ price, usual }) => price <= usual * GOOD_STAY.mostPrice);
  const mean = priced.reduce((sum, { listing: { rating } }) => sum + rating, 0) / priced.length;
  // Ten reviews at 5.0 say less than three hundred at 4.9: a few are held back towards what is usual.
  const ratingOf = ({ rating, reviews }: Listing): number => {
    return (rating * reviews + mean * GOOD_STAY.doubt) / (reviews + GOOD_STAY.doubt);
  };
  const qualityOf = qualityAmong(priced.map(({ listing }) => ratingOf(listing)));

  return priced.map(({ listing, price, usual }) => {
    const share = Math.min(99, Math.max(1, qualityOf(ratingOf(listing)))) / 100;
    const value = Math.min(GOOD_STAY.mostValue, Math.max(1 / GOOD_STAY.mostValue, usual / price));

    return { listing, price: Math.round(price), score: (share / (1 - share)) * value };
  });
}

/** What a bed costs on a night like many others, and what one like it usually does. */
function usualNight(listing: Listing, model: PriceModel): { readonly price: number; readonly usual: number } {
  const [size = '', area = '', week = '', nights = ''] = featuresOf(listing);

  return {
    price: listing.price / (effectOf(model, 2, week) * effectOf(model, 3, nights)),
    usual: Math.exp(model.base) * effectOf(model, 0, size) * effectOf(model, 1, area),
  };
}

/** Keeps the best ones of each kind at every price: something for whoever has little, and for whoever has a lot. */
function bestOfEveryBand(stays: readonly ScoredStay[]): readonly ScoredStay[] {
  const { bands, groups, kinds, perBand } = STAYS_KEPT;
  const alike = kinds.flatMap(kind => groups.map(group => ({ ...group, kind })));

  return alike.flatMap(({ from, kind, to }) => {
    const group = stays
      .filter(({ listing }) => listing.kind === kind && from <= listing.sleeps && listing.sleeps <= to)
      .sort((a, b) => a.price - b.price);
    const size = Math.ceil(group.length / bands);

    return Array.from({ length: bands }, (_, band) => {
      return group
        .slice(band * size, (band + 1) * size)
        .sort((a, b) => b.score - a.score)
        .slice(0, perBand);
    }).flat();
  });
}
