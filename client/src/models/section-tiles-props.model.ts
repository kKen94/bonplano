import type { Section } from './question.model';

export interface SectionTilesProps {
  readonly chosen: readonly Section[];
  readonly onChoose: (section: Section) => void;
}
