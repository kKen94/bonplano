import { type ComponentRef, type PropsWithChildren, type ReactElement, useEffect, useRef } from 'react';
import { View } from 'react-native';
import type { ArrivalProps } from '@/models/arrival-props.model';
import { styles } from '@/styles/arrival.styles';

/**
 * Something that takes the place of what somebody has just touched. Whoever uses a keyboard, or hears the app, goes on
 * from here: what they were on is not there any more.
 */
export function Arrival({ label, children }: PropsWithChildren<ArrivalProps>): ReactElement {
  const boxRef = useRef<ComponentRef<typeof View>>(null);

  useEffect(() => {
    boxRef.current?.focus();
  }, [label]);

  return (
    <View ref={boxRef} role="group" aria-label={label} tabIndex={-1} style={styles.box}>
      {children}
    </View>
  );
}
