import { userEvent } from '@testing-library/react-native';
import { screen } from 'expo-router/testing-library';
import * as home from '@/app/index';
import * as plan from '@/app/plan';
import * as plans from '@/app/plans';
import { BrokenPage } from '@/components/broken-page';
import { openApp } from '../fixtures/app.fixture';
import { EVERYTHING } from '../fixtures/city.fixture';
import { addressOf } from '../fixtures/question.fixture';
import { serve } from '../fixtures/site.fixture';

const user = userEvent.setup();

/** Opens the proposals for a city whose places are nothing that the app knows, as a file written wrong would have them. */
async function openBroken(): Promise<void> {
  // React writes in the console every error that a page shows.
  jest.spyOn(console, 'error').mockReturnValue();
  serve({ ...EVERYTHING, places: [{} as never] });
  await openApp(addressOf('/plans', {}));
}

describe('a page that breaks', () => {
  it.each([
    ['the first page', home],
    ['the proposals', plans],
    ['a plan', plan],
  ])('Given %s, When it breaks, Then the router knows what to show in its place', (_, page) => {
    expect(page.ErrorBoundary).toBe(BrokenPage);
  });

  it('Given a search that breaks, When it does, Then the page says so, and leads to the first page', async () => {
    await openBroken();

    expect(await screen.findByRole('heading', { name: 'This page broke' })).toBeOnTheScreen();
    expect(screen.getByRole('alert')).toHaveTextContent(/a mistake of the app, not yours/);
    await user.press(screen.getByRole('link', { name: 'Go to the first page' }));

    expect(await screen.findByRole('heading', { name: 'How much do you want to spend?' })).toBeOnTheScreen();
  });

  it('Given a page that broke, When somebody loads it again, Then the whole app starts again', async () => {
    const reload = jest.spyOn(globalThis.expo, 'reloadAppAsync').mockResolvedValue();
    await openBroken();

    await user.press(await screen.findByRole('button', { name: 'Load it again' }));

    expect(reload).toHaveBeenCalledTimes(1);
  });
});
