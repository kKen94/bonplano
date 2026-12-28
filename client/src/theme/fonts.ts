import { Gabarito_700Bold } from '@expo-google-fonts/gabarito/700Bold';
import { Gabarito_800ExtraBold } from '@expo-google-fonts/gabarito/800ExtraBold';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans/400Regular';
import { InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans/600SemiBold';
import { FontDisplay, type FontResource } from 'expo-font';
import { fontFamily } from '@/helpers/font-family.helper';
import type { FontName } from '@/models/font-name.model';

/** In a browser the words are there at once, in a font of its own, and change when ours arrive. */
const display = FontDisplay.SWAP;

/** The font files, which travel with the app: nobody else is asked for them. */
export const FONT_FILES: Readonly<Record<FontName, FontResource>> = {
  Gabarito_700Bold: { uri: Gabarito_700Bold, display },
  Gabarito_800ExtraBold: { uri: Gabarito_800ExtraBold, display },
  InstrumentSans_400Regular: { uri: InstrumentSans_400Regular, display },
  InstrumentSans_600SemiBold: { uri: InstrumentSans_600SemiBold, display },
};

/** The fonts, by what they are for. */
export const FONTS = {
  title: fontFamily('Gabarito_700Bold'),
  number: fontFamily('Gabarito_800ExtraBold'),
  text: fontFamily('InstrumentSans_400Regular'),
  strong: fontFamily('InstrumentSans_600SemiBold'),
} as const;
