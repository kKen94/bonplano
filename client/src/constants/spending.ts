import type { PaletteToken } from '@/models/palette.model';
import type { Spending } from '@/models/plan-bill.model';

/** What the money goes to, in the order it is shown, each with its colour. */
export const SPENDINGS: readonly { readonly on: Spending; readonly colour: PaletteToken }[] = [
  { on: 'sleep', colour: 'sleepBar' },
  { on: 'eat', colour: 'eatBar' },
  { on: 'fun', colour: 'funBar' },
  { on: 'rides', colour: 'ridesBar' },
];
