import { PRICES_BY_YEAR } from '../constants/facts.ts';
import { DAYS_KEPT } from '../constants/reading.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { PriceTable } from '../models/price-table.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { toJson } from './json.helper.ts';

/** Asks Eurostat how much eating out costs in a country from one year to the next, as the mean of the months. */
export async function askPricesByYear(
  { readData }: Pick<Reader, 'readData'>,
  country: string,
  today: string,
): Promise<CityFacts['restaurantPrices']> {
  const { codes, page, table } = PRICES_BY_YEAR;
  const answer = await readData(`${table}&geo=${codes[country] ?? country}`, {
    days: DAYS_KEPT.pages,
    isWhole: text => (toJson(text) as Partial<PriceTable> | undefined)?.value !== undefined,
  });
  const { dimension, value } = JSON.parse(answer.toString('utf8')) as PriceTable;
  const months = Object.entries(dimension.time.category.index).flatMap(([month, index]) => {
    const price = value[index];

    return price === undefined ? [] : [{ year: month.slice(0, 4), price }];
  });
  const byYear = Array.from(
    Map.groupBy(months, ({ year }) => year),
    ([year, its]) => {
      const mean = its.reduce((sum, { price }) => sum + price, 0) / its.length;

      return [year, Math.round(mean * 10) / 10] as const;
    },
  );

  return { byYear: Object.fromEntries(byYear), url: page, date: today };
}
