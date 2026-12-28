import { Link } from 'expo-router';
import type { ReactElement } from 'react';
import { View } from 'react-native';
import { Icon } from '@/components/icon';
import { usePalette } from '@/hooks/use-palette';
import type { OutLinksProps } from '@/models/out-links-props.model';
import { styles } from '@/styles/out-links.styles';

/** Pages of other sites. Each opens beside the app, which stays where it is. */
export function OutLinks({ links, small = false }: OutLinksProps): ReactElement {
  const palette = usePalette();

  return (
    <View role="list" style={small ? styles.sources : styles.links}>
      {links.map(({ label, url }) => (
        <View key={url} role="listitem" style={styles.item}>
          <Link
            href={url as `https://${string}`}
            target="_blank"
            rel="noopener"
            style={[small ? styles.source : styles.link, { color: palette.link }]}
          >
            {label}
            {/* It never goes on a line by itself. */}
            {'\u00a0'}
            <Icon inline name="out" colour={palette.link} size={14} />
          </Link>
        </View>
      ))}
    </View>
  );
}
