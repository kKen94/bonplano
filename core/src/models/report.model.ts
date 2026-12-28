import type { Purpose } from './purpose.model.ts';

interface AnyReport {
  /** A number drawn at random, new for each report: sending the same one again changes nothing, and it names nobody. */
  readonly id: string;
  /** The id of the city that it is about. */
  readonly city: string;
}

/** A hidden gem, from somebody who says that they live there: which place it is, and what one goes there for. */
interface GemReported extends AnyReport {
  readonly kind: 'gem';
  readonly place: string;
  readonly purposes: readonly Purpose[];
}

/** A hidden gem that the map does not have. Its name and its street are the only words that anybody writes. */
interface MissingGemReported extends AnyReport {
  readonly kind: 'missing';
  readonly name: string;
  readonly street: string;
  readonly purposes: readonly Purpose[];
}

/** A place that was closed when the plan said to go there. */
interface ClosureReported extends AnyReport {
  readonly kind: 'closure';
  readonly place: string;
  /** The day of the stop, as "2026-12-28". */
  readonly date: string;
  /** Its hour, in minutes after midnight: 1500 is one in the morning of the day after. */
  readonly at: number;
}

/** A city that the app does not know yet, and that somebody would like: here the id is the one that the map gives it. */
interface CityWanted extends AnyReport {
  readonly kind: 'city';
}

/** What somebody tells the app. None of them says who sent it (ADR 0020). */
export type Report = GemReported | MissingGemReported | ClosureReported | CityWanted;
