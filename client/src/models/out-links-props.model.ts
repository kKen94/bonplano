import type { FactLink } from './stop-facts.model';

export interface OutLinksProps {
  readonly links: readonly FactLink[];
  /** True for the pages that something comes from: smaller, one under the other. */
  readonly small?: boolean;
}
