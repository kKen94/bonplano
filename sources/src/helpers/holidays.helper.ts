import type { City } from 'core';
import { HOLIDAYS } from '../constants/facts.ts';
import { DAYS_KEPT } from '../constants/reading.ts';
import type { Holiday } from '../models/holiday.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { toJson } from './json.helper.ts';

/**
 * Asks for the public holidays of a city, for this year and some more. The ones of a single town, such as the day of its
 * patron saint, are not in the list.
 *
 * @param country its code: "IT".
 * @param codes the parts of the country that it is in, as "IT-45".
 */
export async function askHolidays(
  { readData }: Pick<Reader, 'readData'>,
  country: string,
  codes: readonly string[],
  today: string,
): Promise<City['holidays']> {
  const thisYear = Number(today.slice(0, 4));
  const years = Array.from({ length: HOLIDAYS.years + 1 }, (_, index) => thisYear + index);
  const dates: string[] = [];

  for (const year of years) {
    const answer = await readData(`${HOLIDAYS.url}/${country}/${year}`, {
      days: DAYS_KEPT.pages,
      isWhole: text => Array.isArray(toJson(text)),
    });
    const holidays = JSON.parse(answer.toString('utf8')) as readonly Holiday[];

    dates.push(...holidays.filter(holiday => isRestDay(holiday, codes)).map(({ date }) => date));
  }

  const days = [...new Set(dates.map(date => date.slice(5)))].sort();
  const everyYear = days.filter(day => years.every(year => dates.includes(`${year}-${day}`)));
  const moving = dates.filter(date => date >= today && !everyYear.includes(date.slice(5)));

  return {
    dates: [...everyYear, ...new Set(moving)],
    until: `${thisYear + HOLIDAYS.years}-12-31`,
    url: `${HOLIDAYS.url}/${country}/${thisYear + 1}`,
    date: today,
  };
}

function isRestDay({ holidayTypes, nationalHoliday, subdivisionCodes }: Holiday, codes: readonly string[]): boolean {
  return holidayTypes.includes('Public') && (nationalHoliday || codes.some(code => subdivisionCodes?.includes(code)));
}
