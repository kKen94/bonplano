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

/**
 * How the tourist tax of a city is found in what its beds ask, each for one person and some nights. One bed in ten has a
 * site that adds it to the price, and says how much it is.
 *
 * - `shortStay`: until how many nights a stay is short. In some cities the longer ones pay only the first nights.
 * - `leastBeds` and `leastShare`: how many have to add something, and one in how many. Where nobody asks a tax a few beds
 *   in a thousand add the VAT.
 * - `near`: two sums, or two parts of the price, are the same when they are this near. `nearUnder` is for the ones under
 *   a sum that may be only the most that is asked.
 * - `leastAgreed` and `timesTheNext`: how many of them have to agree, and how many times the ones that agree on
 *   something else.
 * - `leastUnder`: how many have to ask the same part of the price, for the sum to be only the most.
 * - `leastLong` and `wholeNights`: how many longer stays have to pay the same number of nights, and how near to a whole
 *   number it is.
 * - `changed`: by how much what was written by hand can be wrong before somebody has to look at it.
 */
export const TOURIST_TAX = {
  shortStay: 3,
  leastBeds: 50,
  leastShare: 0.01,
  near: 0.03,
  nearUnder: 0.01,
  leastAgreed: 1 / 3,
  timesTheNext: 2,
  leastUnder: 5,
  leastLong: 3,
  wholeNights: 0.02,
  changed: 0.1,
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
