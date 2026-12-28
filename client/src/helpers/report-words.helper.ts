import type { TFunction } from 'i18next';
import { DAY_AND_MONTH } from '@/constants/date-formats';
import { formatDay } from '@/helpers/calendar.helper';
import type { KeptReport } from '@/models/kept-report.model';

/** What somebody reported, in a few words: "Breakfast, Drinks", or that it was closed. */
function subject({ report }: KeptReport, t: TFunction): string {
  switch (report.kind) {
    case 'gem':
    case 'missing':
      return report.purposes.map(purpose => t(`purpose.${purpose}`)).join(', ');
    case 'closure':
      return t('gem.closed');
    case 'city':
      return t('gem.cityAsked');
  }
}

function progress({ day, report, step }: KeptReport, today: string, t: TFunction, language: string): string {
  if (step !== 'received') {
    return t(`gem.${step}`);
  }

  if (report.kind === 'gem' && day >= today) {
    return t('gem.tonight');
  }

  return t('gem.received', { date: formatDay(day, language, DAY_AND_MONTH) });
}

/**
 * Says what somebody reported and how far it has got.
 *
 * @param kept the report, as this phone keeps it.
 * @param today the day it is, as "2026-12-28".
 * @param t the texts.
 * @param language their language.
 */
export function describeReport(kept: KeptReport, today: string, t: TFunction, language: string): string {
  return `${subject(kept, t)} · ${progress(kept, today, t, language)}`;
}
