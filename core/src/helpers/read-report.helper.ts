import { DAYS_CLOSED, IN_A_REPORT, LONGEST_NAME, PURPOSES } from '../constants.ts';
import type { Purpose } from '../models/purpose.model.ts';
import type { Report } from '../models/report.model.ts';
import { addDays, isDay } from './date.helper.ts';

/**
 * Reads a report that comes from the network, where anybody can write anything.
 *
 * @param value what arrived.
 * @param today the day it arrived, as "2026-12-28".
 * @returns the report and nothing else that came with it, or null when something is missing or makes no sense.
 */
export function readReport(value: unknown, today: string): Report | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }

  const said = value as Readonly<Record<string, unknown>>;
  const id = matching(said['id'], IN_A_REPORT.id);
  const city = matching(said['city'], said['kind'] === 'city' ? IN_A_REPORT.onMap : IN_A_REPORT.known);

  if (id === null || city === null) {
    return null;
  }

  switch (said['kind']) {
    case 'gem':
      return readGem({ id, city }, said);
    case 'missing':
      return readMissing({ id, city }, said);
    case 'closure':
      return readClosure({ id, city }, said, today);
    case 'city':
      return { kind: 'city', id, city };
    default:
      return null;
  }
}

function readGem(common: Pick<Report, 'id' | 'city'>, said: Readonly<Record<string, unknown>>): Report | null {
  const place = matching(said['place'], IN_A_REPORT.known);
  const purposes = readPurposes(said['purposes']);

  return place === null || purposes.length === 0 ? null : { kind: 'gem', ...common, place, purposes };
}

function readMissing(common: Pick<Report, 'id' | 'city'>, said: Readonly<Record<string, unknown>>): Report | null {
  const name = readWords(said['name']);
  const street = readWords(said['street']);
  const purposes = readPurposes(said['purposes']);

  return name === '' || street === '' || purposes.length === 0
    ? null
    : { kind: 'missing', ...common, name, street, purposes };
}

function readClosure(
  common: Pick<Report, 'id' | 'city'>,
  said: Readonly<Record<string, unknown>>,
  today: string,
): Report | null {
  const { at, date } = said;
  const place = matching(said['place'], IN_A_REPORT.known);

  if (place === null || typeof at !== 'number' || !Number.isInteger(at) || at < 0 || at > IN_A_REPORT.latest) {
    return null;
  }

  // Where somebody is, it can already be tomorrow.
  if (typeof date !== 'string' || !isDay(date) || date > addDays(today, 1) || date < addDays(today, -DAYS_CLOSED)) {
    return null;
  }

  return { kind: 'closure', ...common, place, date, at };
}

function matching(value: unknown, pattern: RegExp): string | null {
  return typeof value === 'string' && pattern.test(value) ? value : null;
}

/** Each purpose once, in the usual order. None when one of them does not exist. */
function readPurposes(value: unknown): readonly Purpose[] {
  if (!Array.isArray(value) || value.length > PURPOSES.length) {
    return [];
  }

  const isKnown = value.every(purpose => PURPOSES.some(known => known === purpose));

  return isKnown ? PURPOSES.filter(purpose => value.includes(purpose)) : [];
}

/** What somebody wrote, on one line and without what nobody sees. Nothing when it is too long to be a name. */
function readWords(value: unknown): string {
  const words = typeof value === 'string' ? value.replace(/[\p{C}\s]+/gu, ' ').trim() : '';

  return words.length > LONGEST_NAME ? '' : words;
}
