import type { IconName } from './icon-props.model';

export interface IconButtonProps {
  readonly icon: IconName;
  /** What the button does, for who hears the app. */
  readonly label: string;
  readonly disabled: boolean;
  readonly onPress: () => void;
}
