import type { GemReport } from '../../src/models/gem-report.model.ts';
import type { PlaceEvidence } from '../../src/models/place-evidence.model.ts';
import type { Price } from '../../src/models/price.model.ts';
import type { Voice } from '../../src/models/voice.model.ts';

export const TODAY = '2026-12-25';

/** 1,644 days before TODAY: four years and a half, when a piece of evidence counts half. */
export const HALF_LIFE_AGO = '2022-06-25';

/** A voice that counts 1: published today, for the place, and precise. Each site has its own page and no known author. */
export function voice(publisher: string, changes: Partial<Voice> = {}): Voice {
  return {
    publisher,
    author: null,
    url: `https://${publisher}.example/page`,
    date: TODAY,
    opinion: 'for',
    praises: ['tagliatelle'],
    ...changes,
  };
}

/** A report that counts as a whole person: sent today, and it says what to go there for. */
export function gemReport(changes: Partial<GemReport> = {}): GemReport {
  return { date: TODAY, praises: ['passatelli'], ...changes };
}

/** What so many people sent today, each of them once. */
export function gemReportsBy(people: number): GemReport[] {
  return Array.from({ length: people }, () => gemReport());
}

export function price(amount: number, changes: Partial<Price> = {}): Price {
  return { item: 'tagliatelle', amount, url: 'https://a-menu.example', date: TODAY, ...changes };
}

export function place(id: string, evidence: Partial<PlaceEvidence> = {}): PlaceEvidence {
  return { id, voices: [], gemReports: [], prices: [], ...evidence };
}

/** Places that nobody recommends, one for each amount: they only tell what the tagliatelle usually cost. */
export function placesSelling(...amounts: readonly number[]): PlaceEvidence[] {
  return amounts.map((amount, index) => place(`other-${String(index)}`, { prices: [price(amount)] }));
}
