import type { Href } from 'expo-router';
import type { StyleProp, ViewStyle } from 'react-native';

/**
 * How a link moves between the pages: "forward" adds a page on top, even when it is the same with another question;
 * "back" takes away what is above that page; "instead" puts it in the place of this one.
 */
export type LinkDirection = 'forward' | 'back' | 'instead';

export interface LinkBoxProps {
  readonly href: Href;
  /** What the link does, for who hears the app, when its own words do not say it. */
  readonly label?: string;
  /** Where that page goes: on top of this one, unless it says otherwise. */
  readonly leads?: LinkDirection;
  readonly style: StyleProp<ViewStyle>;
}
