import type { ICON_PATHS } from '@/constants/icons';

export type IconName = keyof typeof ICON_PATHS;

export interface IconProps {
  readonly name: IconName;
  /** The colour of its line, as the words beside it. */
  readonly colour: string;
  /** Its side, in points. */
  readonly size: number;
  /** True when it is one of the words of a line of text. */
  readonly inline?: boolean;
}
