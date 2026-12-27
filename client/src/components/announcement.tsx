import type { ReactElement } from 'react';
import { Text } from 'react-native';

import type { AnnouncementProps } from '@/models/announcement-props.model';
import { styles } from '@/styles/announcement.styles';

/**
 * Says something to who hears the app instead of seeing it, every time its text changes. It is always on the page, even
 * when it is empty: a screen reader follows only what was already there. iOS does not know it, and will need
 * `AccessibilityInfo`.
 */
export function Announcement({ text }: AnnouncementProps): ReactElement {
  return (
    <Text aria-live="polite" style={styles.unseen}>
      {text}
    </Text>
  );
}
