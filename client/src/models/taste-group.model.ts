import type { Draft } from './question.model';

/** Some of the tastes that can be picked, under one title. */
export interface TasteGroup {
  readonly key: keyof Pick<Draft, 'events' | 'bars' | 'visits'>;
  readonly title: string;
  readonly options: readonly { readonly value: string; readonly label: string }[];
}
