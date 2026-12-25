import { type ComponentRef, type ReactElement, useEffect, useEffectEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { CURRENCY_SIGN } from '@/constants/budget';
import { SIGN_SIZE } from '@/constants/budget-frame';
import { layoutAmount } from '@/helpers/amount-layout.helper';
import { currencyComesFirst } from '@/helpers/amount.helper';
import { useHydrated } from '@/hooks/use-hydrated';
import { usePalette } from '@/hooks/use-palette';
import { FONTS } from '@/theme/fonts';

interface AmountInputProps {
  /** The budget, as the reader's language writes it. */
  readonly budget: string;
  /** What somebody is typing, or null when nobody is. */
  readonly typed: string | null;
  /** The room for the digits, in points. */
  readonly room: number;
  /** Whether it has a line of its own. */
  readonly alone: boolean;
  readonly onStart: () => void;
  readonly onType: (text: string) => void;
  readonly onStop: () => void;
}

/** The amount in the frame, with its currency beside it: touch it, and type another one. */
export function AmountInput({ budget, typed, room, alone, onStart, onType, onStop }: AmountInputProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const hydrated = useHydrated();
  const fieldRef = useRef<ComponentRef<typeof TextInput>>(null);

  // Somebody can touch the field when the page is drawn and not alive yet, and nobody hears it. It starts then: the
  // digits would join the ones already there.
  const startIfTouched = useEffectEvent(() => {
    if (fieldRef.current?.isFocused()) {
      onStart();
    }
  });
  useEffect(() => {
    if (hydrated) {
      startIfTouched();
    }
  }, [hydrated]);

  const shown = typed ?? budget;
  // An empty field shows the budget behind the cursor, and is as wide as that.
  const layout = layoutAmount(shown === '' ? budget : shown, room);
  const signFirst = currencyComesFirst(i18n.language);
  const sign = (
    <Text maxFontSizeMultiplier={1} style={[styles.currency, { color: palette.ink }]}>
      {CURRENCY_SIGN}
    </Text>
  );

  return (
    <View style={[styles.amount, alone && styles.alone]}>
      {signFirst ? sign : null}
      <TextInput
        ref={fieldRef}
        aria-label={t('budget.label')}
        // Digits typed before the page is alive would go nowhere.
        editable={hydrated}
        inputMode="numeric"
        maxFontSizeMultiplier={1}
        onBlur={onStop}
        onChangeText={onType}
        onFocus={onStart}
        placeholder={budget}
        placeholderTextColor={palette.soft}
        style={[styles.digits, layout, { color: palette.ink }]}
        value={shown}
      />
      {signFirst ? null : sign}
    </View>
  );
}

const styles = StyleSheet.create({
  alone: { flexBasis: '100%' },
  amount: { alignItems: 'center', flex: 1, flexDirection: 'row', justifyContent: 'center' },
  currency: { fontFamily: FONTS.number, fontSize: SIGN_SIZE },
  digits: { fontFamily: FONTS.number, height: 72, padding: 0, textAlign: 'center' },
});
