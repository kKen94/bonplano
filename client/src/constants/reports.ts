import type { KeptReport } from '@/models/kept-report.model';

/** Under what name the phone keeps what it has reported. */
export const KEPT_REPORTS = 'reports';

/** What there is until somebody reports something, and while a page of the site is written. */
export const NO_REPORTS: readonly KeptReport[] = [];

export const REPORT_STEPS: readonly KeptReport['step'][] = ['waiting', 'received', 'refused'];

/** For how long a place found closed waits before it is sent, in milliseconds: who touched the wrong button says so. */
export const TIME_TO_TAKE_BACK = 10_000;

/** How long to wait before each new try, in milliseconds, and then always the last one. None is shorter than a minute. */
export const PAUSES = [60_000, 300_000, 900_000, 1_800_000] as const;

/** How much longer a pause can be, by chance: phones that lost the api together do not all come back together. */
export const LONGER_BY_CHANCE = 0.5;

/** What the api answers to a report that will never be good, however many times it is sent. */
export const REFUSALS: readonly number[] = [400, 403, 413, 415];

/** For how many days after a plan somebody can say that a place in it was closed. */
export const DAYS_TO_SAY = 7;
