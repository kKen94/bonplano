import type { Section } from './question.model';

export interface SectionTilesProps {
  readonly chosen: readonly Section[];
  /** The ones that the city does not have: they are off, and nobody can turn them on. */
  readonly missing: readonly Section[];
  readonly onChoose: (section: Section) => void;
}
