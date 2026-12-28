import type { FoundOption, SearchFieldProps } from './search-field-props.model';

export interface FoundListProps extends Pick<SearchFieldProps, 'label' | 'nothing' | 'onPick'> {
  readonly found: readonly FoundOption[];
}
