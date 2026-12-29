import type { DayPart } from 'core';
import type { TFunction } from 'i18next';
import { BAR_CATEGORIES, EVENT_CATEGORIES, VISIT_CATEGORIES } from '@/constants/categories';
import { DINNER_TIMES, PARTS_OF_SECTION, SECTIONS } from '@/constants/question';
import { formatTime } from '@/helpers/clock.helper';
import { toggled } from '@/helpers/toggled.helper';
import type { CityEntry, CityHas } from '@/models/city-data.model';
import type { Draft, Section } from '@/models/question.model';
import type { TasteGroup } from '@/models/taste-group.model';

/** The parts of the day that a question is about, whatever way it was asked. */
export function partsAsked({ length, parts, sections }: Draft): readonly DayPart[] {
  switch (length) {
    case 'day':
      return parts;
    case 'trip':
      return sections.flatMap(section => PARTS_OF_SECTION[section]);
    case 'evening':
      return [
        ...(sections.includes('eat') ? (['dinner'] as const) : []),
        ...(sections.includes('fun') ? (['evening'] as const) : []),
      ];
  }
}

/** Tells whether they need somewhere to sleep: nobody books a bed for a day out. */
export function asksForBed({ length, sections }: Pick<Draft, 'length' | 'sections'>): boolean {
  return length !== 'day' && sections.includes('sleep');
}

/**
 * The tastes worth asking about: nobody picks a museum for a night out, a cocktail for a morning, or an event where the
 * app knows none.
 */
export function tasteGroups(draft: Draft, has: CityHas, t: TFunction): TasteGroup[] {
  const parts = partsAsked(draft);
  const byDay = parts.includes('morning') || parts.includes('afternoon');
  const byNight = parts.includes('evening');

  return [
    ...(has.events && (byDay || byNight)
      ? [
          {
            key: 'events' as const,
            title: t('form.events'),
            options: EVENT_CATEGORIES.map(value => ({ value, label: t(`event.${value}`) })),
          },
        ]
      : []),
    ...(byNight
      ? [
          {
            key: 'bars' as const,
            title: t('form.bars'),
            options: BAR_CATEGORIES.map(value => ({ value, label: t(`bar.${value}`) })),
          },
        ]
      : []),
    ...(byDay
      ? [
          {
            key: 'visits' as const,
            title: t('form.visits'),
            options: VISIT_CATEGORIES.map(value => ({ value, label: t(`visit.${value}`) })),
          },
        ]
      : []),
  ];
}

/** The times that dinner can start at, in minutes after midnight, from when a city begins to have it. */
export function dinnerTimes({ times }: Pick<CityEntry, 'times'>): number[] {
  const { after, step } = DINNER_TIMES;
  const { earliest, latest } = times.dinner;

  return Array.from(
    { length: Math.floor((latest + after - earliest) / step) + 1 },
    (_, index) => earliest + index * step,
  );
}

/** A dinner time as the form writes it: the empty text is any time. */
export function timeValue(minutes: number | null): string {
  return minutes === null ? '' : formatTime(minutes);
}

/** Turns something on or off. The last one that is on stays: nobody asks for nothing. */
export function toggledButOne<Value>(list: readonly Value[], value: Value, order: readonly Value[]): Value[] {
  const next = toggled(list, value);

  return order.filter(item => (next.length === 0 ? list : next).includes(item));
}

/** Turns one of the things to do on or off. Where the app knows no beds, a bed alone would be asking for nothing. */
export function toggledSection(chosen: readonly Section[], section: Section, has: CityHas): readonly Section[] {
  const next = toggledButOne(chosen, section, SECTIONS);

  return has.stays || next.some(one => one !== 'sleep') ? next : chosen;
}
