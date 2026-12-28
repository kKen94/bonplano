import type { Loading } from './loading.model';
import type { TextFieldProps } from './text-field-props.model';

/** Something that has the name that somebody is typing. */
export interface FoundOption {
  readonly id: string;
  readonly name: string;
  /** What tells it from the others with the same name. Empty when nobody knows. */
  readonly about: string;
}

export interface SearchFieldProps extends Pick<TextFieldProps, 'label' | 'onType'> {
  readonly typed: string;
  /** What has that name, the likeliest first. */
  readonly found: Loading<readonly FoundOption[]>;
  /** What to say while the list arrives. */
  readonly wait: string;
  /** What to say when nothing has that name. */
  readonly nothing: string;
  readonly onPick: (option: FoundOption) => void;
}
