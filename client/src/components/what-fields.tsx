import { DAY_PARTS } from 'core';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { BedField } from '@/components/bed-field';
import { Choices } from '@/components/choices';
import { Field } from '@/components/field';
import { PickField } from '@/components/pick-field';
import { SectionTiles } from '@/components/section-tiles';
import { TastesField } from '@/components/tastes-field';
import { HAS_ALL } from '@/constants/cities';
import { DINNER_KINDS } from '@/constants/question';
import { readTime } from '@/helpers/clock.helper';
import {
  asksForBed,
  dinnerTimes,
  partsAsked,
  tasteGroups,
  timeValue,
  toggledButOne,
  toggledSection,
} from '@/helpers/form.helper';
import { toggled } from '@/helpers/toggled.helper';
import { usePalette } from '@/hooks/use-palette';
import type { FormFieldsProps } from '@/models/form-fields-props.model';
import { styles } from '@/styles/field.styles';

/** What to do, and what somebody likes: the form asks only what the rest of the question needs. */
export function WhatFields({ form }: FormFieldsProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  const { change, draft, place } = form;
  const { dinnerAt, dinnerKinds, length, parts, sections } = draft;
  const has = place?.city.has ?? HAS_ALL;
  const groups = tasteGroups(draft, has, t);
  const times = place === null ? [] : dinnerTimes(place.city).map(timeValue);

  return (
    <>
      {length === 'day' ? (
        <Field title={t('form.parts')}>
          <Choices
            label={t('form.parts')}
            look="chips"
            options={DAY_PARTS.map(value => ({ value, label: t(`part.${value}`) }))}
            chosen={parts}
            onChoose={part => {
              change({ parts: toggledButOne(parts, part, DAY_PARTS) });
            }}
          />
        </Field>
      ) : (
        <>
          <SectionTiles
            chosen={sections}
            missing={has.stays ? [] : ['sleep']}
            onChoose={section => {
              change({ sections: toggledSection(sections, section, has) });
            }}
          />
          {place === null || has.stays ? null : (
            <Text style={[styles.hint, { color: palette.soft }]}>{t('form.noBeds', { city: place.city.name })}</Text>
          )}
        </>
      )}
      {partsAsked(draft).includes('dinner') ? (
        <>
          <Field title={t('form.dinnerKinds')} hint={t('form.dinnerKindsAny')}>
            <Choices
              label={t('form.dinnerKinds')}
              look="chips"
              options={DINNER_KINDS.map(value => ({ value, label: t(`dinner.${value}`) }))}
              chosen={dinnerKinds}
              onChoose={kind => {
                change({ dinnerKinds: toggled(dinnerKinds, kind) });
              }}
            />
          </Field>
          <PickField
            title={t('form.dinnerAt')}
            options={[
              { value: timeValue(null), label: t('form.anyTime') },
              // A time that came with the address is there too, even when the form does not offer it.
              ...[...new Set([...times, timeValue(dinnerAt)])]
                .filter(time => time !== '')
                .sort()
                .map(time => ({ value: time, label: time })),
            ]}
            chosen={timeValue(dinnerAt)}
            onChoose={time => {
              change({ dinnerAt: readTime(time) });
            }}
          />
        </>
      ) : null}
      {asksForBed(draft) && has.stays ? <BedField form={form} /> : null}
      {groups.length === 0 ? null : <TastesField groups={groups} draft={draft} onChange={change} />}
    </>
  );
}
