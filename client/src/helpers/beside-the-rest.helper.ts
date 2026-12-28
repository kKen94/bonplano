import { PixelRatio } from 'react-native';
import type { BesideTheRest } from '@/models/beside-the-rest.model';

/**
 * The style of words beside something that does not shrink, as a name and its price: they take the room that is left. When
 * it is less than they need, because the phone writes everything larger, the rest goes on the line below, and no word is
 * broken in two.
 *
 * @param room what the longest words need, in points, when the phone writes them as they are.
 */
export function besideTheRest(room = 110): BesideTheRest {
  return { flexBasis: room * PixelRatio.getFontScale(), flexGrow: 1, flexShrink: 1 };
}
