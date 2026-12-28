import Storage from 'expo-sqlite/kv-store';
import { KEPT_REPORTS } from '@/constants/reports';
import type { KeptReport } from '@/models/kept-report.model';
import type { NewReport } from '@/models/reports.model';
import { WEDNESDAY } from './city.fixture';

type Of<Kind extends NewReport['kind']> = Extract<NewReport, { readonly kind: Kind }>;

export const GEM: Of<'gem'> = { kind: 'gem', city: 'sampletown', place: 'n12', purposes: ['bar'] };
export const CLOSURE: Of<'closure'> = {
  kind: 'closure',
  city: 'sampletown',
  place: 'trattoria',
  date: WEDNESDAY,
  at: 1200,
};
export const MISSING: Of<'missing'> = {
  kind: 'missing',
  city: 'sampletown',
  name: 'Da Psi',
  street: 'Via Psi',
  purposes: ['restaurant', 'pizza'],
};
export const WANTED: Of<'city'> = { kind: 'city', city: 'n2' };

/** A report as a phone keeps it, received on that Wednesday in January. */
export function kept(report: NewReport, changes: Partial<Omit<KeptReport, 'report'>> = {}): KeptReport {
  const id = '11111111-1111-4111-8111-111111111111';

  return { report: { ...report, id }, step: 'received', day: WEDNESDAY, name: 'Somewhere', ...changes };
}

/** Leaves something on the phone, as if it had been there since the last time. */
export function keepOnThePhone(what: unknown): void {
  Storage.setItemSync(KEPT_REPORTS, typeof what === 'string' ? what : JSON.stringify(what));
}
