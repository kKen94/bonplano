import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

describe('an address without a page', () => {
  it('Given a wrong address, When it is opened, Then the app says so and leads to the first page', async () => {
    const user = userEvent.setup();
    await renderRouter('src/app', { initialUrl: '/nowhere' });

    expect(await screen.findByRole('heading', { name: 'There is no page here' })).toBeOnTheScreen();
    await user.press(screen.getByText('Go to the first page'));

    expect(await screen.findByRole('heading', { name: 'How much do you want to spend?' })).toBeOnTheScreen();
  });
});
