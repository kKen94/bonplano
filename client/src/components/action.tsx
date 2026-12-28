import type { ReactElement } from 'react';
import { Pressable, Text } from 'react-native';
import { Icon } from '@/components/icon';
import { LinkBox } from '@/components/link-box';
import { usePalette } from '@/hooks/use-palette';
import type { ActionProps } from '@/models/action-props.model';
import { styles } from '@/styles/action.styles';

/** Something to do: a link when it leads to another page, a button when it changes this one. */
export function Action(props: ActionProps): ReactElement {
  const { icon, label, look, narrow = false } = props;
  const palette = usePalette();
  const isSecond = look === 'second';
  const box = [
    styles.box,
    styles[look],
    narrow && styles.narrow,
    isSecond ? { borderColor: palette.line } : { backgroundColor: palette.accent, borderColor: palette.accent },
  ];
  const color = isSecond ? palette.ink : palette.onAccent;
  const words = (
    <>
      {icon === undefined ? null : <Icon name={icon} colour={color} size={20} />}
      <Text style={[styles.words, look === 'main' && !narrow && styles.large, { color }]}>{label}</Text>
    </>
  );

  if ('href' in props) {
    return (
      <LinkBox href={props.href} leads={props.leads ?? 'forward'} style={box}>
        {words}
      </LinkBox>
    );
  }

  return (
    <Pressable role="button" aria-expanded={props.open} onPress={props.onPress} style={box}>
      {words}
    </Pressable>
  );
}
