import { addDays } from 'core';
import type { TFunction } from 'i18next';
import { MEDIUM_DAY } from '@/constants/date-formats';
import { formatDay } from '@/helpers/calendar.helper';
import type { Asked } from '@/models/asked.model';

/** What a question is about, in one line: "Bologna, Sat, Oct 3, for 2". */
export function describeQuestion({ data, question }: Asked, t: TFunction, language: string): string {
  const { date, length, nights, people } = question;
  const from = formatDay(date, language, MEDIUM_DAY);
  const to = formatDay(addDays(date, nights), language, MEDIUM_DAY);

  return t('plans.describe', {
    count: people,
    city: data.files.city.name,
    date: length === 'trip' ? t('plans.fromTo', { from, to }) : from,
  });
}

/** How much earlier, or later, as one says it: "half an hour", "45 minutes". */
export function sayMinutes(minutes: number, t: TFunction): string {
  switch (minutes) {
    case 30:
      return t('offer.halfHour');
    case 60:
      return t('offer.hour');
    default:
      return t('offer.minutes', { count: minutes });
  }
}
