import type { CityFiles } from 'core';
import { FIRST_DRAFT, STAY_KINDS } from '@/constants/question';
import { asksForBed } from '@/helpers/form.helper';
import type { Question } from '@/models/question.model';

/**
 * Drops what somebody likes from what they ask, for when nothing is like that.
 *
 * @param question what they ask.
 * @param files the city: where the app knows no beds, which kind they would like is not what stands in the way.
 * @returns the same question for which anything will do, or null when it already is so. A room in the home of somebody
 * else is there only if they had asked for it.
 */
export function withoutTastes(question: Question, { stays }: Pick<CityFiles, 'stays'>): Question | null {
  const { bars, dinnerKinds, events, stayKinds, visits } = question;
  const anyBed = STAY_KINDS.filter(kind => [...FIRST_DRAFT.stayKinds, ...stayKinds].includes(kind));
  const isPicky =
    [bars, dinnerKinds, events, visits].some(({ length }) => length > 0) ||
    (asksForBed(question) && stays.length > 0 && stayKinds.length < anyBed.length);

  return isPicky
    ? { ...question, bars: [], dinnerAt: null, dinnerKinds: [], events: [], stayKinds: anyBed, visits: [] }
    : null;
}
