import type { PropsWithChildren, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { MOST_FOUND } from '@/constants/finding';
import { usePalette } from '@/hooks/use-palette';
import type { FoundListProps } from '@/models/found-list-props.model';
import { styles } from '@/styles/search-field.styles';

/** What has the name that somebody is typing: touch one, and it is picked. */
export function FoundList(props: PropsWithChildren<FoundListProps>): ReactElement {
  const { label, found, nothing, onPick, children } = props;
  const { t } = useTranslation();
  const palette = usePalette();
  const more = found.length - MOST_FOUND;
  const words = [styles.about, styles.words, { color: palette.soft }];

  return (
    <View style={[styles.found, { backgroundColor: palette.card, borderColor: palette.line }]}>
      {found.length === 0 ? <Text style={words}>{nothing}</Text> : null}
      <View role="group" aria-label={label}>
        {found.slice(0, MOST_FOUND).map((option, index) => (
          <Pressable
            key={option.id}
            role="button"
            onPress={() => {
              onPick(option);
            }}
            style={[styles.option, index > 0 && styles.next, { borderColor: palette.line }]}
          >
            <Text style={[styles.name, { color: palette.ink }]}>{option.name}</Text>
            {option.about === '' ? null : <Text style={[styles.about, { color: palette.soft }]}>{option.about}</Text>}
          </Pressable>
        ))}
      </View>
      {more > 0 ? <Text style={words}>{t('search.more', { count: more })}</Text> : null}
      {children}
    </View>
  );
}
