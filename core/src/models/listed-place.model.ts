import type { MealKind } from './place.model.ts';
import type { Position } from './position.model.ts';
import type { RankedPlace } from './ranked-place.model.ts';

/** What one person spends somewhere, everything included, and where that comes from. */
export interface ListedPrice {
  readonly amount: number;
  /** True when it is what such places usually cost, and nobody knows the price of this one. */
  readonly estimated: boolean;
  /**
   * Where the amount comes from, when no page writes it: what was added up, as in "a first 14, a main 20, cover about 2",
   * where "about" marks what somebody guessed, or the two ends of what the page writes, as in "from 25 to 30".
   */
  readonly of: string | null;
  /** The page that says it. Null when it is estimated, and when there is nothing to pay in a street or a park. */
  readonly url: string | null;
  /** The day it was true. */
  readonly date: string | null;
}

/** The opening hours of a place, as `readOpeningHours` reads them. */
export interface ListedHours {
  readonly text: string;
  readonly url: string;
  /** The day the page was read or, for the map, the day somebody last changed the place. */
  readonly date: string;
}

interface Use {
  /** How many of its kind, among the ones the city lists, it is better than: from 0 to 100, 50 in the middle. */
  readonly quality: number;
  /** Why it is there. */
  readonly reasons: Omit<RankedPlace, 'id' | 'score'>;
}

interface BreakfastUse extends Use {
  readonly type: 'breakfast';
  readonly price: ListedPrice;
}

interface MealUse extends Use {
  readonly type: 'meal';
  readonly kind: MealKind;
  readonly cuisine: string;
  readonly lunch: ListedPrice;
  /** Null when what people say of it is about its lunch alone. */
  readonly dinner: ListedPrice | null;
}

interface BarUse extends Use {
  readonly type: 'bar';
  readonly categories: readonly string[];
  readonly price: ListedPrice;
}

interface VisitUse extends Use {
  readonly type: 'visit';
  readonly categories: readonly string[];
  /** How long it usually takes. */
  readonly minutes: number;
  readonly price: ListedPrice;
}

/** What somebody can go to a place for. A pizzeria that is also a good trattoria has two uses. */
export type PlaceUse = BreakfastUse | MealUse | BarUse | VisitUse;

/** What people say who went to a place and found it closed. */
interface FoundClosed {
  readonly people: number;
  /** The last day that it happened. */
  readonly last: string;
}

/** A place in the file of a city. */
export interface ListedPlace {
  readonly id: string;
  readonly name: string;
  readonly address: string | null;
  readonly website: string | null;
  readonly position: Position;
  /** Null when nobody knows them. */
  readonly hours: ListedHours | null;
  /** Null when nobody said so in the last thirty days. It does not change its order (ADR 0021). */
  readonly foundClosed: FoundClosed | null;
  readonly uses: readonly PlaceUse[];
}
