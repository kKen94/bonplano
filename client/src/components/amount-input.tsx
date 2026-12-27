import { type ComponentRef, type ReactElement, useEffect, useEffectEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, TextInput, View } from 'react-native';
import { CURRENCY_SIGN } from '@/constants/budget';
import { layoutAmount } from '@/helpers/amount-layout.helper';
import { currencyComesFirst } from '@/helpers/amount.helper';
import { useHydrated } from '@/hooks/use-hydrated';
import { usePalette } from '@/hooks/use-palette';

import type { AmountInputProps } from '@/models/amount-input-props.model';
import { styles } from '@/styles/amount-input.styles';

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
