/** The addresses of the tables of Inside Airbnb: one every three months for each area, and after a year it is gone. */
export const BEDS_TABLE =
  /https:\/\/data\.insideairbnb\.com\/(?<area>[^"\s]+)\/(?<date>\d{4}-\d{2}-\d{2})\/data\/listings\.csv\.gz/g;

export const BEDS_ATTRIBUTION = {
  by: 'Inside Airbnb',
  url: 'https://insideairbnb.com/get-the-data/',
  licence: 'CC-BY-4.0',
} as const;

/**
 * How the price of a usual night is found, from prices asked for different nights. A Monday from which the weeks are
 * counted; the stays longer than a week have discounts of their own; the largest groups and the longest stays are too
 * few to tell apart. `doubt` is how many prices it takes to believe an effect by half.
 */
export const PRICE_MODEL = {
  firstMonday: '2020-01-06',
  longestStay: 7,
  mostSleeps: 8,
  mostNights: 4,
  rounds: 12,
  doubt: 5,
} as const;

/**
 * What a bed needs to be proposed: at least ten reviews, the last one within a year, and a place for whoever stays three
 * nights. `doubt` is how many usual reviews are added to its own. Costing half as much as usual is worth `mostValue`
 * times as much, and costing even less is worth no more: it is more often a mistake than a bargain. Whoever asks more
 * than `mostPrice` times the usual does not want guests on those nights: in Bologna it is one in a hundred.
 */
export const GOOD_STAY = {
  reviews: 10,
  daysSinceReview: 365,
  minNights: 3,
  doubt: 10,
  mostValue: 2,
  mostPrice: 3,
} as const;

/**
 * What Airbnb calls the buildings where a room of one's own is not in the home of somebody else. For it a hotel is
 * often a "Private room" too, and only this tells them apart. The words are the same in every country.
 */
export const BUILDINGS = {
  guesthouse: /bed and breakfast|guesthouse|pension/i,
  hotel: /^room in |hotel|hostel|resort/i,
} as const;

/** How many beds a city keeps: the best of ten bands of price, for each kind and each size of group. */
export const STAYS_KEPT = {
  kinds: ['home', 'hotel', 'guesthouse', 'room'],
  bands: 10,
  perBand: 8,
  groups: [
    { from: 1, to: 2 },
    { from: 3, to: 4 },
    { from: 5, to: 6 },
    { from: 7, to: Infinity },
  ],
} as const;
