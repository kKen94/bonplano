import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { generateMetadata } from '@/app';
import { PRODUCT_NAME } from '@/constants/product';

describe('the first page', () => {
  it('Given the app just opened, When the first page is drawn, Then it asks how much to spend', async () => {
    await renderRouter('src/app');

    expect(await screen.findByRole('heading', { name: 'How much do you want to spend?' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Total budget in euros')).toHaveDisplayValue('200');
  });

  it('Given the first page, When + is tapped, Then the budget goes up', async () => {
    const user = userEvent.setup();
    await renderRouter('src/app');

    await user.press(await screen.findByRole('button', { name: 'Spend more' }));

    expect(screen.getByLabelText('Total budget in euros')).toHaveDisplayValue('210');
  });

  it('Given the site being built, When the first page is written, Then it has a title and a description', () => {
    const { title, description } = generateMetadata();

    expect(title).toBe(PRODUCT_NAME);
    expect(description).toContain('how much you want to spend');
  });
});
