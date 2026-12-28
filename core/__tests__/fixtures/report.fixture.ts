import type { Report } from '../../src/models/report.model.ts';

/** The day the reports of the tests arrive. */
export const ARRIVED = '2026-12-28';

const ID = '0f8fad5b-d9cb-469f-a165-70867728950e';

/** One report of each kind, as the app sends it. */
export const REPORTS = {
  gem: { kind: 'gem', id: ID, city: 'sampletown', place: 'n1704157708', purposes: ['restaurant', 'pizza'] },
  missing: {
    kind: 'missing',
    id: ID,
    city: 'sampletown',
    name: 'Osteria Nuova',
    street: 'Via del Pratello 3',
    purposes: ['bar'],
  },
  closure: { kind: 'closure', id: ID, city: 'sampletown', place: 'trattoria-alfa', date: '2026-12-26', at: 1200 },
  city: { kind: 'city', id: ID, city: 'n72959652' },
} as const satisfies Record<Report['kind'], Report>;
