import { DAY_PARTS } from 'core';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { BedField } from '@/components/bed-field';
import { Choices } from '@/components/choices';
import { Field } from '@/components/field';
import { PickField } from '@/components/pick-field';
import { SectionTiles } from '@/components/section-tiles';
import { TastesField } from '@/components/tastes-field';
import { DINNER_KINDS, SECTIONS } from '@/constants/question';
import { readTime } from '@/helpers/clock.helper';
import { asksForBed, dinnerTimes, partsAsked, tasteGroups, timeValue, toggledButOne } from '@/helpers/form.helper';
import { toggled } from '@/helpers/toggled.helper';
import type { FormFieldsProps } from '@/models/form-fields-props.model';

/** What to do, and what somebody likes: the form asks only what the rest of the question needs. */
export function WhatFields({ form }: FormFieldsProps): ReactElement {
  const { t } = useTranslation();
  const { change, draft, place } = form;
  const { dinnerAt, dinnerKinds, length, parts, sections } = draft;
  const groups = tasteGroups(draft, t);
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
        <SectionTiles
          chosen={sections}
          onChoose={section => {
            change({ sections: toggledButOne(sections, section, SECTIONS) });
          }}
        />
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
      {asksForBed(draft) ? <BedField form={form} /> : null}
      {groups.length === 0 ? null : <TastesField groups={groups} draft={draft} onChange={change} />}
    </>
  );
}
