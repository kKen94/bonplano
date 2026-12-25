import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { MAX_BUDGET, MIN_BUDGET } from 'core';
import { type ReactElement, useState } from 'react';
import { BudgetField } from '@/components/budget-field';
import i18next from '@/i18n';

const onChange = jest.fn();

/** The field as a page uses it: the page keeps the budget. */
function Page({ first }: { readonly first: number }): ReactElement {
  const [budget, setBudget] = useState(first);

  return (
    <BudgetField
      value={budget}
      onChange={next => {
        onChange(next);
        setBudget(next);
      }}
    />
  );
}

const field = (): ReturnType<typeof screen.getByLabelText> => screen.getByLabelText('Total budget in euros');

describe('BudgetField', () => {
  afterEach(async () => {
    await i18next.changeLanguage('en');
  });

  it('Given a budget of 1200, When nobody is typing, Then it is written with its separator', async () => {
    await render(<Page first={1200} />);

    expect(field()).toHaveDisplayValue('1,200');
  });

  it.each([
    ['en', 'Total budget in euros', '1,200', ['€', '1,200']],
    ['it', 'Budget totale in euro', '1.200', ['1.200', '€']],
  ])(
    'Given the app in "%s", When a budget is drawn, Then it is written as that language does',
    async (language, label, number, inOrder) => {
      await i18next.changeLanguage(language);
      await render(<Page first={1200} />);

      expect(screen.getByLabelText(label)).toHaveDisplayValue(number);
      const drawn = screen
        .getByLabelText(label)
        .parent?.children.map(child =>
          typeof child === 'string' ? child : String(child.props['value'] ?? child.props['children']),
        );
      expect(drawn).toEqual(inOrder);
    },
  );

  it('Given a budget, When another one is typed, Then the page has it, and the field writes it with its separator', async () => {
    const user = userEvent.setup();
    await render(<Page first={200} />);

    await user.type(field(), '1500');

    expect(onChange).toHaveBeenLastCalledWith(1500);
    expect(field()).toHaveDisplayValue('1,500');
  });

  it('Given a budget, When the field is touched and left, Then it waits for a new one, and keeps the old one', async () => {
    await render(<Page first={200} />);

    await fireEvent(field(), 'focus');
    expect(field()).toHaveDisplayValue('');
    expect(screen.getByPlaceholderText('200')).toBe(field());

    await fireEvent(field(), 'blur');
    expect(field()).toHaveDisplayValue('200');
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each(['1200,50', '1200.50', '1.200,50', '1,200.50'])(
    'Given a budget, When "%s" is typed one key at a time, Then its cents do not join the euros',
    async text => {
      const user = userEvent.setup();
      await render(<Page first={200} />);

      await user.type(field(), text);

      expect(onChange).toHaveBeenLastCalledWith(1200);
      expect(field()).toHaveDisplayValue('1,200');
    },
  );

  it('Given digits just typed, When they are all deleted, Then the budget of before is back', async () => {
    await render(<Page first={200} />);
    await fireEvent(field(), 'focus');

    await fireEvent.changeText(field(), '5');
    await fireEvent.changeText(field(), '');
    await fireEvent(field(), 'blur');

    expect(onChange).toHaveBeenLastCalledWith(200);
    expect(field()).toHaveDisplayValue('200');
  });

  it('Given a budget, When too much is typed, Then it stops at the largest one, and the field shows it', async () => {
    await render(<Page first={200} />);
    await fireEvent(field(), 'focus');

    await fireEvent.changeText(field(), '€5,000,000');

    expect(onChange).toHaveBeenLastCalledWith(MAX_BUDGET);
    expect(field()).toHaveDisplayValue('999999');
  });

  it('Given a browser that fills the field by itself, When nobody touched it, Then the page has the budget', async () => {
    await render(<Page first={200} />);

    await fireEvent.changeText(field(), '300');

    expect(onChange).toHaveBeenLastCalledWith(300);
  });

  it('Given a budget on a phone, When it is typed, Then the keyboard is the one with the digits', async () => {
    await render(<Page first={200} />);

    expect(field()).toHaveProp('inputMode', 'numeric');
  });

  it('Given a budget, When + and then − are tapped, Then it goes up and comes back', async () => {
    const user = userEvent.setup();
    await render(<Page first={200} />);

    await user.press(screen.getByRole('button', { name: 'Spend more' }));
    expect(field()).toHaveDisplayValue('210');

    await user.press(screen.getByRole('button', { name: 'Spend less' }));
    expect(field()).toHaveDisplayValue('200');
  });

  it('Given somebody who is typing, When + is tapped, Then the digits being typed go up too', async () => {
    const user = userEvent.setup();
    await render(<Page first={1200} />);
    await fireEvent(field(), 'focus');

    await user.press(screen.getByRole('button', { name: 'Spend more' }));

    expect(field()).toHaveDisplayValue('1250');
  });

  it('Given who hears the app, When a button changes the budget, Then the new one is said, until another is typed', async () => {
    const user = userEvent.setup();
    await render(<Page first={200} />);

    await user.press(screen.getByRole('button', { name: 'Spend more' }));
    expect(screen.getByText('€210')).toHaveProp('aria-live', 'polite');

    await fireEvent(field(), 'focus');
    expect(screen.queryByText('€210')).toBeNull();
  });

  it('Given a frame too narrow for one line, When it is drawn, Then the amount is above the two buttons', async () => {
    await render(<Page first={200} />);
    const frame = screen.getByRole('button', { name: 'Spend less' }).parent;
    if (frame === null) {
      throw new Error('The buttons are not in a frame.');
    }
    const inOrder = (): string[] =>
      frame
        .queryAll(({ props }) => props['aria-label'] !== undefined || props['accessibilityLabel'] !== undefined)
        .map(({ props }) => String(props['aria-label'] ?? props['accessibilityLabel']));
    expect(inOrder()).toEqual(['Spend less', 'Total budget in euros', 'Spend more']);

    await fireEvent(frame, 'layout', { nativeEvent: { layout: { width: 140 } } });

    expect(inOrder()).toEqual(['Total budget in euros', 'Spend less', 'Spend more']);
  });

  it.each([
    [MIN_BUDGET, 'Spend less', 'Spend more'],
    [MAX_BUDGET, 'Spend more', 'Spend less'],
  ])('Given a budget of %d, When it is at a limit, Then only the way back is open', async (first, closed, open) => {
    await render(<Page first={first} />);

    expect(screen.getByRole('button', { name: closed })).toBeDisabled();
    expect(screen.getByRole('button', { name: open })).toBeEnabled();
  });
});
