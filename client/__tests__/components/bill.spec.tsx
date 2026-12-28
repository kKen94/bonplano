import { render, screen, within } from '@testing-library/react-native';
import type { PlanCost } from 'core';
import { Bill } from '@/components/bill';
import { LIGHT } from '../fixtures/colours.fixture';
import { wordsOf } from '../fixtures/words.fixture';

const COSTS: readonly PlanCost[] = [
  { name: 'price', placeId: 'trattoria', amount: 60, estimated: false },
  { name: 'cover-charge', placeId: 'trattoria', amount: 4.5, estimated: false },
];

describe('Bill', () => {
  it.each([
    ['a card', true, LIGHT.well],
    ['the page', false, LIGHT.card],
  ])('Given a bill on %s, When it is drawn, Then it stands out from it', async (_, sunk, backgroundColor) => {
    await render(<Bill costs={COSTS} sunk={sunk} />);

    const bill = screen.getByLabelText('The bill');
    expect(bill).toHaveStyle({ backgroundColor });
    expect(wordsOf(within(bill).getAllByText(/./))).toEqual(['Price', '€60', 'Cover charge', '€4.50']);
  });
});
