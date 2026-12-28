import type { PropsWithChildren, ReactElement } from 'react';
import { Text, View } from 'react-native';
import { usePalette } from '@/hooks/use-palette';
import type { NoticeProps } from '@/models/notice-props.model';
import { styles } from '@/styles/dead-end.styles';

/** What a page says when it has nothing to show, with the ways out. */
export function DeadEnd({ title, text, children }: PropsWithChildren<NoticeProps>): ReactElement {
  const palette = usePalette();

  return (
    // Whoever hears the app is told: they asked for something else.
    <View role="alert" style={styles.empty}>
      <Text role="heading" aria-level={2} style={[styles.title, { color: palette.ink }]}>
        {title}
      </Text>
      {text === undefined ? null : <Text style={[styles.text, { color: palette.soft }]}>{text}</Text>}
      <View style={styles.actions}>{children}</View>
    </View>
  );
}
