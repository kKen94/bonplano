import { screen } from 'expo-router/testing-library';
import { openApp } from '../fixtures/app.fixture';
import { EVERYTHING } from '../fixtures/city.fixture';
import { addressOf } from '../fixtures/question.fixture';
import { serve } from '../fixtures/site.fixture';

// The pages of the site as they are written, before their code arrives.
jest.mock('@/hooks/use-hydrated', () => ({ useHydrated: () => false }));

beforeEach(() => {
  serve(EVERYTHING);
});

describe('a page that is not alive yet', () => {
  it('Given the form, When it is drawn, Then nothing can be touched, because nobody would answer', async () => {
    await openApp();

    const buttons = await screen.findAllByRole('button');

    expect(buttons.length).toBeGreaterThan(10);
    buttons.forEach(button => {
      expect(button).toBeDisabled();
    });
  });

  it('Given the proposals, When they are drawn, Then the title is the one that is good for any question', async () => {
    await openApp(addressOf('/plans', { budget: 350 }));

    expect(await screen.findByRole('heading', { name: 'The proposals' })).toBeOnTheScreen();
    expect(screen.queryByText(/350/)).toBeNull();
  });
});
