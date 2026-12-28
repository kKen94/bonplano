import { render, screen, userEvent } from '@testing-library/react-native';
import { PickField } from '@/components/pick-field';

const OPTIONS = [
  { value: 'morning', label: 'Morning' },
  { value: 'evening', label: 'Evening' },
];

describe('PickField', () => {
  it('Given an answer that is not one of those, When the field is drawn, Then it is empty, and can be filled', async () => {
    const user = userEvent.setup();
    const onChoose = jest.fn();
    await render(<PickField title="You arrive" options={OPTIONS} chosen="never" onChoose={onChoose} />);

    await user.press(screen.getByRole('button', { name: 'You arrive:' }));
    await user.press(screen.getByRole('button', { name: 'Evening' }));

    expect(onChoose).toHaveBeenCalledWith('evening');
    expect(screen.queryByRole('button', { name: 'Evening' })).toBeNull();
  });
});
