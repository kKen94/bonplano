import { useFocusEffect, useRouter } from 'expo-router';
import type { ReactElement } from 'react';
import { Text } from 'react-native';
import { usePageFocus } from '@/hooks/use-page-focus';
import { clear, draw } from '../fixtures/dom.fixture';

jest.mock('expo-router', () => ({ useFocusEffect: jest.fn(), useRouter: jest.fn() }));

function Page({ titled }: { readonly titled: boolean }): ReactElement {
  const titleRef = usePageFocus();

  return (
    <>
      {titled ? <Text ref={titleRef}>The title</Text> : null}
      <button type="button">The button</button>
    </>
  );
}

/** Draws a page, that has another one before it or has not. */
function drawPage(hasOneBefore: boolean, titled = true): HTMLElement {
  jest.mocked(useRouter).mockReturnValue({ canGoBack: () => hasOneBefore } as ReturnType<typeof useRouter>);

  return draw(<Page titled={titled} />);
}

/** The page comes to the front. What it gives back is for when it leaves it. */
function open(): () => void {
  const leave = jest.mocked(useFocusEffect).mock.lastCall?.[0]();

  if (typeof leave !== 'function') {
    throw new Error('The page does not say what to do when it goes away.');
  }

  return leave;
}

describe('usePageFocus in a browser', () => {
  afterEach(clear);

  it('Given a page that opens from another, When it is there, Then who uses a keyboard is on its title', () => {
    drawPage(true);

    open();

    expect(document.activeElement?.textContent).toBe('The title');
    expect(document.activeElement?.getAttribute('tabindex')).toBe('-1');
  });

  it('Given the first page, When the browser has loaded it, Then nobody is moved', () => {
    drawPage(false);

    open();

    expect(document.activeElement).toBe(document.body);
  });

  it('Given a page without a title, When it opens, Then nobody is moved', () => {
    drawPage(true, false);

    open();

    expect(document.activeElement).toBe(document.body);
  });

  it('Given a page that somebody left from a button, When they come back, Then they are on it', () => {
    const button = drawPage(true).querySelector('button');
    const leave = open();
    button?.focus();
    leave();
    button?.blur();

    open();

    expect(document.activeElement).toBe(button);
  });
});
