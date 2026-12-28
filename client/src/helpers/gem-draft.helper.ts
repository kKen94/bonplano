import type { MapEntry } from 'core';
import type { TFunction } from 'i18next';
import { DAY_AND_MONTH } from '@/constants/date-formats';
import { formatDay } from '@/helpers/calendar.helper';
import type { GemDraft } from '@/models/gem-draft.model';
import type { GemAnswer } from '@/models/gem-form.model';
import type { KeptReport } from '@/models/kept-report.model';
import type { NewReport } from '@/models/reports.model';

/** Where a place is: its address or, when nobody wrote it, the street of what is nearest. */
export function whereIs({ address, near }: MapEntry, t: TFunction): string {
  return address ?? (near === null ? '' : t('gem.near', { street: near }));
}

/** The name of the place, picked or written. Empty until there is one. */
export function nameIn({ place, written }: GemDraft): string {
  return place?.name ?? written?.name.trim() ?? '';
}

/** Makes a report of what somebody said. */
export function toReport(draft: GemDraft, city: string): NewReport {
  const { place, purposes, written } = draft;

  return place === null
    ? { kind: 'missing', city, name: nameIn(draft), street: written?.street.trim() ?? '', purposes }
    : { kind: 'gem', city, place: place.id, purposes };
}

/**
 * Tells what comes of sending a report.
 *
 * @param draft what somebody said.
 * @param before what this phone had already said of the same place, if it had.
 * @returns with a name when it can be sent.
 */
export function answerTo(draft: GemDraft, before: KeptReport | undefined): GemAnswer {
  const { place, purposes, written } = draft;
  const name = nameIn(draft);

  if (name === '' || (place === null && written?.street.trim() === '')) {
    return { kind: 'missingPlace' };
  }

  if (before !== undefined) {
    return { kind: 'already', date: before.day };
  }

  if (purposes.length === 0) {
    return { kind: 'missingPurpose' };
  }

  return { kind: place === null ? 'thanksByHand' : 'thanks', name };
}

/** The same, as somebody reads it. */
export function wordsFor(answer: GemAnswer, t: TFunction, language: string): string {
  switch (answer.kind) {
    case 'already':
      return t('gem.already', { date: formatDay(answer.date, language, DAY_AND_MONTH) });
    case 'thanks':
    case 'thanksByHand':
      return t(`gem.${answer.kind}`, { name: answer.name });
    default:
      return t(`gem.${answer.kind}`);
  }
}
