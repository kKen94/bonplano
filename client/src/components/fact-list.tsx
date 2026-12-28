import type { ReactElement } from 'react';
import { Text, View } from 'react-native';
import { spokenIn } from '@/helpers/spoken-in.helper';
import { usePalette } from '@/hooks/use-palette';
import type { FactListProps } from '@/models/fact-list-props.model';
import { styles } from '@/styles/stop-details.styles';

/** Some things to know, one under the other. */
export function FactList({ facts, spoken }: FactListProps): ReactElement {
  const palette = usePalette();

  return (
    <View style={styles.facts}>
      {facts.map(({ text, said }) => (
        <Text key={text + (said ?? '')} style={[styles.fact, { color: palette.ink }]}>
          {text}
          {said === undefined ? null : (
            <>
              {' '}
              <Text {...spokenIn(spoken)}>{said}</Text>
            </>
          )}
        </Text>
      ))}
    </View>
  );
}
