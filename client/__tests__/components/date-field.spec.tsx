import { render, screen, userEvent } from '@testing-library/react-native';
import { DateField } from '@/components/date-field';

const user = userEvent.setup();
const LIMITS = { first: '2027-01-13', last: '2028-01-13', onChange: jest.fn() };

describe('DateField', () => {
  it('Given a city that is not there yet, When the field is drawn, Then it says next Saturday, and waits', async () => {
    await render(<DateField {...LIMITS} value={null} />);

    expect(screen.getByRole('button', { name: 'When: Next Saturday' })).toBeDisabled();
  });

  it('Given an open calendar, When the day is not known any more, Then it goes on from the first one', async () => {
    const { rerender } = await render(<DateField {...LIMITS} value="2027-03-06" />);
    await user.press(screen.getByRole('button', { name: 'When: Saturday, March 6' }));

    await rerender(<DateField {...LIMITS} value={null} />);

    expect(screen.queryByRole('button', { name: 'Saturday, March 6', selected: true })).toBeNull();
    expect(screen.getByText('March 2027')).toBeOnTheScreen();
  });
});
