import { useFocusEffect } from 'expo-router';
import { useTabTitle } from '@/hooks/use-tab-title';
import { clear, draw } from '../fixtures/dom.fixture';

jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));

function Page({ title }: { readonly title: string }): null {
  useTabTitle(title);

  return null;
}

describe('useTabTitle in a browser', () => {
  afterEach(clear);

  it.each([
    ['With €200', 'With €200 · Bonplano'],
    ['Bonplano', 'Bonplano'],
  ])('Given a page called "%s", When it comes to the front, Then the tab says: %s', (title, expected) => {
    draw(<Page title={title} />);

    jest.mocked(useFocusEffect).mock.lastCall?.[0]();

    expect(document.title).toBe(expected);
  });
});
