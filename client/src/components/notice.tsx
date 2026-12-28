import type { PropsWithChildren, ReactElement } from 'react';
import { Text, View } from 'react-native';
import { usePalette } from '@/hooks/use-palette';
import type { NoticeProps } from '@/models/notice-props.model';
import { styles } from '@/styles/notice.styles';

/** Something the app has to say beside the plans, with what one can do about it. */
export function Notice({ title, text, children }: PropsWithChildren<Required<NoticeProps>>): ReactElement {
  const palette = usePalette();

  return (
    <View style={[styles.notice, { backgroundColor: palette.offer }]}>
      <Text role="heading" aria-level={2} style={[styles.title, { color: palette.ink }]}>
        {title}
      </Text>
      <Text style={[styles.text, { color: palette.ink }]}>{text}</Text>
      {children}
    </View>
  );
}
