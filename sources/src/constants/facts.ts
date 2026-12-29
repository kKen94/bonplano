import type { PartTime } from 'core';

/**
 * The countries that use the euro, by their codes: the app writes every price in euros, and would be wrong elsewhere.
 *
 * @see https://european-union.europa.eu/institutions-law-budget/euro/countries-using-euro_en
 */
export const EURO_COUNTRIES = [
  'AT',
  'BE',
  'BG',
  'CY',
  'DE',
  'EE',
  'ES',
  'FI',
  'FR',
  'GR',
  'HR',
  'IE',
  'IT',
  'LT',
  'LU',
  'LV',
  'MT',
  'NL',
  'PT',
  'SI',
  'SK',
] as readonly string[];

/**
 * How far from the middle of a city its places can be, in kilometres: seven for one of 390,000 people, as Bologna is, and
 * twice as many when there are eight times as many people. In a small town there is still something in the hamlets
 * around, and in a huge one nobody crosses it all for a dinner.
 */
export const REACH = { km: 7, people: 390_000, least: 3, most: 12 } as const;

/**
 * What the map is asked about a new city: the areas it is in, from the country to the province, and the hours of the
 * restaurants around. `reachKm` are the kilometres to look at, one after the other until there are enough of them: in a
 * small town a few restaurants are not a habit.
 */
export const SURROUNDINGS = { levels: '^[2-7]$', reachKm: [20, 60] } as const;

/**
 * When people eat, from when the restaurants are open on a usual day. Whoever has lunch gets there an hour after they
 * open, and has dinner three hours before they close. It was tried on 21 cities, from Madrid to Helsinki (ADR 0026).
 *
 * - `day`: a Thursday far from any holiday.
 * - `least`: how many restaurants it takes.
 * - `opens`: one that opens then is there for lunch; before, it is for breakfast.
 * - `closes`: one that closes after this time has dinner.
 */
export const MEAL_TIMES = {
  day: '2027-01-14',
  least: 20,
  opens: { from: 600, to: 870 },
  closes: 1200,
  lunchAfterOpening: 60,
  dinnerBeforeClosing: 180,
  roundTo: 30,
} as const;

/**
 * When breakfast begins, and the morning, until so many minutes before lunch. They are the same everywhere: museums and
 * cafes open at about the same time.
 */
export const BREAKFAST: PartTime = { earliest: 480, usual: 540, latest: 570 };
export const MORNING = { earliest: 570, usual: 600, beforeLunch: 90 } as const;

/** When the other parts of the day begin, in minutes from the usual time of lunch, and of dinner for the last two. */
export const AROUND_MEALS: Readonly<Record<'lunch' | 'afternoon' | 'dinner' | 'evening', PartTime>> = {
  lunch: { earliest: -30, usual: 0, latest: 60 },
  afternoon: { earliest: 90, usual: 150, latest: 240 },
  dinner: { earliest: -60, usual: 0, latest: 60 },
  evening: { earliest: 0, usual: 0, latest: 180 },
};

/**
 * Where the public holidays of a country are, year by year, and for how many years after this one they are written in a
 * city. It is made for programs, and free for who earns nothing from it.
 *
 * @see https://nagerholidays.com/api
 */
export const HOLIDAYS = { url: 'https://nagerholidays.com/api/v4/Holidays', years: 5 } as const;

/**
 * How much the prices of restaurants change from one year to the next, by country: the table of Eurostat for programs,
 * and the page where people read it. It calls Greece in a way of its own.
 *
 * @see https://ec.europa.eu/eurostat/web/user-guides/data-browser/api-data-access/api-introduction
 */
export const PRICES_BY_YEAR = {
  table:
    'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_minr' +
    '?format=JSON&unit=I25&coicop18=CP1111&sinceTimePeriod=2013-01',
  page: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_minr/default/table',
  codes: { GR: 'EL' } as Readonly<Record<string, string>>,
} as const;

/** How many beds of a table have to be in a city, for the table to be the one of the city or of the region around it. */
export const LEAST_BEDS = 50;

/** What nobody has found yet for any city but the ones where somebody wrote it by hand. */
export const TO_WRITE_BY_HAND = [
  '`rideFare`: what a ride costs. Until then the plans say that they do not know it',
  '`agenda`: where the city publishes its events, if it does. Until then it has none',
  '`holidays`: the day of its patron saint, when shops close for it',
] as const;

/** What a program makes a city from: where it is, with the rest of its facts, and what was read about it. */
export const STARTING_FILES = ['city.json', 'evidence.json'] as const;
