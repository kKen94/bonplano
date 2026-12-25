import { MAX_BUDGET, MIN_BUDGET } from 'core';
import { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AmountInput } from '@/components/amount-input';
import { Announcement } from '@/components/announcement';
import { StepButton } from '@/components/step-button';
import { FIRST_FRAME_WIDTH, FRAME_BORDER, FRAME_PADDING } from '@/constants/budget-frame';
import { layoutFrame } from '@/helpers/amount-layout.helper';
import { formatAmount, formatMoney } from '@/helpers/amount.helper';
import { useHydrated } from '@/hooks/use-hydrated';
import { usePalette } from '@/hooks/use-palette';
import { useTypedBudget } from '@/hooks/use-typed-budget';

interface BudgetFieldProps {
  /** The budget, always inside the limits. */
  readonly value: number;
  readonly onChange: (budget: number) => void;
}

/** Where the budget is typed: a number in a frame, between the two buttons that move it by one step. */
export function BudgetField({ value, onChange }: BudgetFieldProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const hydrated = useHydrated();
  const { typed, stepped, start, type, step, stop } = useTypedBudget(value, onChange);
  const [width, setWidth] = useState(FIRST_FRAME_WIDTH);
  const { stacked, room } = layoutFrame(width);

  // Until the page is alive the buttons look closed, because a tap would go nowhere.
  const less = (
    <StepButton
      key="less"
      sign="−"
      label={t('budget.less')}
      disabled={!hydrated || value <= MIN_BUDGET}
      onPress={() => {
        step('less');
      }}
    />
  );
  const more = (
    <StepButton
      key="more"
      sign="+"
      label={t('budget.more')}
      disabled={!hydrated || value >= MAX_BUDGET}
      onPress={() => {
        step('more');
      }}
    />
  );
  const amount = (
    <AmountInput
      key="amount"
      budget={formatAmount(value, i18n.language)}
      typed={typed}
      room={room}
      alone={stacked}
      onStart={start}
      onType={type}
      onStop={stop}
    />
  );

  return (
    <View
      onLayout={({ nativeEvent }) => {
        setWidth(nativeEvent.layout.width);
      }}
      style={[
        styles.frame,
        stacked && styles.stacked,
        { backgroundColor: palette.input, borderColor: typed === null ? palette.ink : palette.link },
      ]}
    >
      {stacked ? [amount, less, more] : [less, amount, more]}
      <Announcement text={stepped ? formatMoney(value, i18n.language) : ''} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    borderRadius: 26,
    borderWidth: FRAME_BORDER,
    flexDirection: 'row',
    padding: FRAME_PADDING,
  },
  stacked: { flexWrap: 'wrap', justifyContent: 'space-between' },
});
