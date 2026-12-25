import { act } from 'react';
import { type Root, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { AmountInput } from '@/components/amount-input';

const onStart = jest.fn();

const input = (
  <AmountInput
    budget="200"
    typed={null}
    room={150}
    alone={false}
    onStart={onStart}
    onType={jest.fn()}
    onStop={jest.fn()}
  />
);

describe('AmountInput in a browser', () => {
  let root: Root;

  /** The page as it arrives: drawn, and not alive yet. */
  function draw(): HTMLElement {
    const place = document.body.appendChild(document.createElement('div'));
    place.innerHTML = renderToString(input);

    return place;
  }

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    document.body.replaceChildren();
  });

  it('Given a page not alive yet, When it is drawn, Then nothing can be typed in it', () => {
    const place = draw();
    expect(place.querySelector('input')?.readOnly).toBe(true);

    act(() => {
      root = hydrateRoot(place, input);
    });

    expect(place.querySelector('input')?.readOnly).toBe(false);
    expect(onStart).not.toHaveBeenCalled();
  });

  it('Given a field touched before the page was alive, When it comes alive, Then a new amount starts', () => {
    const place = draw();
    place.querySelector('input')?.focus();

    act(() => {
      root = hydrateRoot(place, input);
    });

    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
