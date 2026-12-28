import { type ComponentRef, type ReactElement, useEffect, useRef, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { Field } from '@/components/field';
import { Icon } from '@/components/icon';
import { useHydrated } from '@/hooks/use-hydrated';
import { usePalette } from '@/hooks/use-palette';
import type { OpenerProps } from '@/models/opener-props.model';
import { styles } from '@/styles/opener.styles';

/** Something the form asks that has too many answers to show them all: touch it, and they open under it. */
export function Opener({ title, value, disabled = false, children }: OpenerProps): ReactElement {
  const palette = usePalette();
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<ComponentRef<typeof Pressable>>(null);
  const wasOpenRef = useRef(false);
  const asleep = disabled || !hydrated;

  useEffect(() => {
    if (wasOpenRef.current && !open) {
      // What was touched goes away with the rest, and who uses a keyboard would be nowhere.
      buttonRef.current?.focus();
    }

    wasOpenRef.current = open;
  }, [open]);

  return (
    <Field inline title={title}>
      <Pressable
        ref={buttonRef}
        role="button"
        aria-label={`${title}: ${value}`}
        aria-expanded={open}
        disabled={asleep}
        onPress={() => {
          setOpen(!open);
        }}
        style={[styles.pill, { backgroundColor: palette.card }, asleep && styles.asleep]}
      >
        <Text style={[styles.value, { color: palette.ink }]}>{value}</Text>
        <Icon name={open ? 'shut' : 'open'} colour={palette.soft} size={20} />
      </Pressable>
      {open
        ? children(() => {
            setOpen(false);
          })
        : null}
    </Field>
  );
}
