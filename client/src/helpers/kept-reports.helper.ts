import { REPORT_DAYS, daysBetween, isDay, lettersOf, readReport } from 'core';
import { KEPT_REPORTS, REPORT_STEPS } from '@/constants/reports';
import { nowIn } from '@/helpers/clock.helper';
import { readStorage, writeStorage } from '@/helpers/storage.helper';
import type { KeptReport } from '@/models/kept-report.model';
import type { NewReport } from '@/models/reports.model';

/** What a report is about. Two that are about the same thing say it twice. */
function subjectOf(report: NewReport): string {
  switch (report.kind) {
    case 'gem':
    case 'closure':
      return [report.kind, report.city, report.place].join(' ');
    case 'missing':
      return [report.kind, report.city, lettersOf(report.name), lettersOf(report.street)].join(' ');
    case 'city':
      return [report.kind, report.city].join(' ');
  }
}

/** What this phone has already reported about the same thing, if it has. */
export function findKept(kept: readonly KeptReport[], report: NewReport): KeptReport | undefined {
  const subject = subjectOf(report);

  return kept.find(one => subjectOf(one.report) === subject);
}

/** The places of a city that this phone found closed. They are forgotten with the report, after thirty days. */
export function closedHere(kept: readonly KeptReport[], city: string): string[] {
  return kept.flatMap(({ report }) => (report.kind === 'closure' && report.city === city ? [report.place] : []));
}

function toKept(value: unknown): KeptReport[] {
  if (typeof value !== 'object' || value === null) {
    return [];
  }

  const { day, name, report: said, step: written } = value as Readonly<Record<string, unknown>>;
  const step = REPORT_STEPS.find(known => known === written);

  if (typeof day !== 'string' || !isDay(day) || typeof name !== 'string' || step === undefined) {
    return [];
  }

  const report = readReport(said, day);

  return report === null ? [] : [{ report, step, day, name }];
}

function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    // It was cut while it was written. The app opens all the same.
    return [];
  }
}

/** Reads what this phone has reported, without what is too old to matter and what is not as the app writes it. */
export function readKept(): readonly KeptReport[] {
  const written = parse(readStorage(KEPT_REPORTS) ?? '[]');
  const today = nowIn('UTC', Date.now()).date;

  return (Array.isArray(written) ? written : [])
    .flatMap(toKept)
    .filter(({ day, report }) => daysBetween(day, today) <= REPORT_DAYS[report.kind]);
}

/** @returns whether they will be there the next time that the app opens. */
export function writeKept(kept: readonly KeptReport[]): boolean {
  return writeStorage(KEPT_REPORTS, JSON.stringify(kept));
}
