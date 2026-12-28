import { Link } from 'expo-router';
import type { PropsWithChildren, ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { LINK_MOVES } from '@/constants/link-moves';
import type { LinkBoxProps } from '@/models/link-box-props.model';

/**
 * A box that leads to another page, whatever is in it. It is a plain box: something to press keeps every click for
 * itself, and the browser would load the whole page again.
 */
export function LinkBox({
  href,
  label,
  leads = 'forward',
  style,
  children,
}: PropsWithChildren<LinkBoxProps>): ReactElement {
  return (
    <Link asChild {...LINK_MOVES[leads]} href={href}>
      <View aria-label={label} style={StyleSheet.flatten(style)}>
        {children}
      </View>
    </Link>
  );
}
