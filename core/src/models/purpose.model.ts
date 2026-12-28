import type { MealKind } from './place.model.ts';

/** What somebody goes to a place for. Two places are compared only when they are for the same thing. */
export type Purpose = 'breakfast' | MealKind | 'bar' | 'visit';
