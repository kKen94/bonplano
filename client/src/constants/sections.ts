import type { IconName } from '@/models/icon-props.model';
import type { PaletteToken } from '@/models/palette.model';
import type { Section } from '@/models/question.model';

/** What each section looks like: its drawing, its pastel and the text on it, and the fuller shade for thin things. */
export const SECTION_LOOKS: Readonly<
  Record<Section, { icon: IconName; pastel: PaletteToken; text: PaletteToken; bar: PaletteToken }>
> = {
  eat: { icon: 'fork', pastel: 'eat', text: 'onEat', bar: 'eatBar' },
  sleep: { icon: 'bed', pastel: 'sleep', text: 'onSleep', bar: 'sleepBar' },
  fun: { icon: 'ticket', pastel: 'fun', text: 'onFun', bar: 'funBar' },
};
