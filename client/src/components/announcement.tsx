import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';

interface AnnouncementProps {
  /** What to say; nothing when it is empty. */
  readonly text: string;
}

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

const styles = StyleSheet.create({
  unseen: { height: 1, overflow: 'hidden', position: 'absolute', width: 1 },
});
