import { Gabarito_700Bold } from '@expo-google-fonts/gabarito/700Bold';
import { Gabarito_800ExtraBold } from '@expo-google-fonts/gabarito/800ExtraBold';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans/400Regular';
import { FontDisplay } from 'expo-font';
import { Platform } from 'react-native';

/** In a browser the words are there at once, in a font of its own, and change when ours arrive. */
const display = FontDisplay.SWAP;

/** The font files, which travel with the app: nobody else is asked for them. */
export const FONT_FILES = {
  Gabarito_700Bold: { uri: Gabarito_700Bold, display },
  Gabarito_800ExtraBold: { uri: Gabarito_800ExtraBold, display },
  InstrumentSans_400Regular: { uri: InstrumentSans_400Regular, display },
};

/** Without the second name, a browser that waits for a font, or never gets it, writes with serifs. */
function family(name: keyof typeof FONT_FILES): string {
  return Platform.OS === 'web' ? `${name}, sans-serif` : name;
}

/** The fonts, by what they are for. */
export const FONTS = {
  title: family('Gabarito_700Bold'),
  number: family('Gabarito_800ExtraBold'),
  text: family('InstrumentSans_400Regular'),
} as const;
