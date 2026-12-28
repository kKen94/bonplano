import { PURPOSES } from 'core';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Action } from '@/components/action';
import { Answer } from '@/components/answer';
import { Choices } from '@/components/choices';
import { Field } from '@/components/field';
import { GemPlace } from '@/components/gem-place';
import { wordsFor } from '@/helpers/gem-draft.helper';
import { toggled } from '@/helpers/toggled.helper';
import { useGemForm } from '@/hooks/use-gem-form';
import { usePalette } from '@/hooks/use-palette';
import type { GemFieldsProps } from '@/models/gem-form-props.model';
import { styles } from '@/styles/gem.styles';

/** What there is to say of a hidden gem. Only who lives there gets past the first question. */
export function GemFields({ city }: GemFieldsProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const form = useGemForm(city);
  const { answer, change, draft, send } = form;
  const { isLocal, purposes } = draft;
  const local = t('gem.local', { city: city.name });

  return (
    <>
      <Field title={local}>
        <Choices
          label={local}
          look="chips"
          options={[
            { value: 'yes', label: t('gem.localYes') },
            { value: 'no', label: t('gem.localNo') },
          ]}
          chosen={isLocal === null ? [] : [isLocal ? 'yes' : 'no']}
          onChoose={value => {
            change({ isLocal: value === 'yes' });
          }}
        />
        <Text style={[styles.about, { color: palette.soft }]}>{t('gem.localWhy')}</Text>
      </Field>
      {isLocal ? (
        <>
          <GemPlace form={form} city={city} />
          <Field title={t('gem.purposes')}>
            <Choices
              label={t('gem.purposes')}
              look="chips"
              options={PURPOSES.map(value => ({ value, label: t(`purpose.${value}`) }))}
              chosen={purposes}
              onChoose={value => {
                change({ purposes: toggled(purposes, value) });
              }}
            />
          </Field>
          <View style={styles.sending}>
            <Action look="main" label={t('gem.send')} onPress={send} />
            <Answer text={answer === null ? null : wordsFor(answer, t, i18n.language)} />
          </View>
        </>
      ) : null}
    </>
  );
}
