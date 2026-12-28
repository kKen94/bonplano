import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { Field } from '@/components/field';
import { GemSearch } from '@/components/gem-search';
import { PickedPlace } from '@/components/picked-place';
import { TextButton } from '@/components/text-button';
import { TextField } from '@/components/text-field';
import { usePalette } from '@/hooks/use-palette';
import type { GemPlaceProps } from '@/models/gem-form-props.model';
import { styles } from '@/styles/gem.styles';

/** Which place it is: one of the list or, when it is not there, the one that somebody writes. */
export function GemPlace({ form, city }: GemPlaceProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  const { change, draft } = form;
  const { place, written } = draft;

  if (written === null) {
    return (
      <Field title={t('gem.name')}>
        {place === null ? (
          <GemSearch form={form} city={city} />
        ) : (
          <PickedPlace
            name={place.name}
            about={place.about}
            onChange={() => {
              change({ place: null });
            }}
          />
        )}
      </Field>
    );
  }

  return (
    <>
      <Field title={t('gem.name')}>
        <TextField
          focused
          label={t('gem.name')}
          value={written.name}
          onType={name => {
            change({ written: { ...written, name } });
          }}
        />
      </Field>
      <Field title={t('gem.street')}>
        <TextField
          label={t('gem.street')}
          value={written.street}
          onType={street => {
            change({ written: { ...written, street } });
          }}
        />
        <Text style={[styles.about, { color: palette.soft }]}>{t('gem.byHand')}</Text>
        <TextButton
          label={t('gem.list')}
          onPress={() => {
            change({ written: null });
          }}
        />
      </Field>
    </>
  );
}
