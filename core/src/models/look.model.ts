import type { NightOut } from './evening-pools.model.ts';

/** What makes two evenings look alike. */
export interface Look {
  readonly stayId: string | undefined;
  readonly dinner: string | null;
  readonly nightOut: NightOut;
}
