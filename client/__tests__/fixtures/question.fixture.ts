import type { CityFiles } from 'core';
import { FIRST_DRAFT } from '@/constants/question';
import { ownParams, writeDraft } from '@/helpers/question-address.helper';
import type { CityData } from '@/models/city-data.model';
import type { Question } from '@/models/question.model';
import { ATTRIBUTIONS, CITY, EVERYTHING, SATURDAY } from './city.fixture';

/** What the form asks as it opens, about the invented city: Saturday evening, for two, with 200. */
export function question(changes: Partial<Question> = {}): Question {
  return { ...FIRST_DRAFT, city: CITY.id, date: SATURDAY, ...changes };
}

/** A city as the app keeps it. */
export function cityData(files: CityFiles = EVERYTHING): CityData {
  return {
    files,
    attributions: ATTRIBUTIONS,
    listed: new Map([...files.places, ...files.events, ...files.exhibitions].map(item => [item.id, item])),
    stays: new Map(files.stays.map(stay => [stay.id, stay])),
    lastEvent: '2027-01-17',
  };
}

/** The address of a page about a question, with what only the page of a proposal has. */
export function addressOf(
  page: '/' | '/plans' | '/plan' | '/report',
  changes: Partial<Question> = {},
  plan: Readonly<Record<string, string>> = {},
): string {
  return `${page}?${new URLSearchParams(ownParams({ ...writeDraft(question(changes)), ...plan })).toString()}`;
}
