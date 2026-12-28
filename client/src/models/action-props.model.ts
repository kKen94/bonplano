import type { Href } from 'expo-router';
import type { IconName } from './icon-props.model';
import type { LinkDirection } from './link-box-props.model';

interface ActionLook {
  readonly label: string;
  /** A drawing before the words. */
  readonly icon?: IconName;
  /** True when another one stands beside it. */
  readonly narrow?: boolean;
  /** The main thing to do on a page, the other one, or a small one on a card. */
  readonly look: 'main' | 'second' | 'small';
}

interface ActionLink extends ActionLook {
  /** The page it leads to. */
  readonly href: Href;
  readonly leads?: LinkDirection;
}

interface ActionButton extends ActionLook {
  readonly onPress: () => void;
  /** Whether what it opens is open, when it opens something under it. */
  readonly open?: boolean;
}

export type ActionProps = ActionLink | ActionButton;
