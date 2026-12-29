import { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { Choices } from '@/components/choices';
import { Field } from '@/components/field';
import { Icon } from '@/components/icon';
import { toggled } from '@/helpers/toggled.helper';
import { useHydrated } from '@/hooks/use-hydrated';
import { usePalette } from '@/hooks/use-palette';
import type { TastesFieldProps } from '@/models/tastes-field-props.model';
import { styles } from '@/styles/opener.styles';

/** What somebody likes, closed until they want to say it: without it, the app looks at everything. */
export function TastesField({ groups, draft, onChange }: TastesFieldProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  // Concerts and comedy are there only where the app knows the events.
  const anything = t(groups.some(({ key }) => key === 'events') ? 'form.tastesAny' : 'form.tastesAnyHere');
  const picked = groups.flatMap(({ key, options }) =>
    options.filter(({ value }) => draft[key].includes(value)).map(({ label }) => label),
  );

  return (
    <View style={[styles.open, { backgroundColor: palette.card }]}>
      <Pressable
        role="button"
        aria-expanded={open}
        disabled={!hydrated}
        onPress={() => {
          setOpen(!open);
        }}
        style={styles.row}
      >
        <View style={styles.words}>
          <Text style={[styles.title, { color: palette.ink }]}>{t('form.tastes')}</Text>
          <Text style={[styles.summary, { color: palette.soft }]}>
            {picked.length === 0 ? anything : picked.join(', ')}
          </Text>
        </View>
        <Icon name={open ? 'shut' : 'open'} colour={palette.soft} size={20} />
      </Pressable>
      {open ? (
        <>
          <Text style={[styles.summary, { color: palette.soft }]}>{t('form.tastesHint')}</Text>
          {groups.map(({ key, title, options }) => (
            <Field key={key} title={title}>
              <Choices
                sunk
                label={title}
                look="chips"
                options={options}
                chosen={draft[key]}
                onChoose={value => {
                  onChange({ [key]: toggled(draft[key], value) });
                }}
              />
            </Field>
          ))}
        </>
      ) : null}
    </View>
  );
}
