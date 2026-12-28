import { Link } from 'expo-router';
import type { PropsWithChildren, ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { LINK_MOVES } from '@/constants/link-moves';
import type { LinkBoxProps } from '@/models/link-box-props.model';

/** A box that leads to another page, whatever is in it. On the web it is link-box.web.tsx. */
export function LinkBox({
  href,
  label,
  leads = 'forward',
  style,
  children,
}: PropsWithChildren<LinkBoxProps>): ReactElement {
  return (
    <Link asChild {...LINK_MOVES[leads]} href={href}>
      <Pressable aria-label={label} style={StyleSheet.flatten(style)}>
        {children}
      </Pressable>
    </Link>
  );
}
