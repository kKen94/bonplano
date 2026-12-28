import { act } from 'react';
import type { ReactElement } from 'react';
import { useFollowed } from '@/hooks/use-followed';
import { clear, draw } from '../fixtures/dom.fixture';
import { written } from '../fixtures/site-page.fixture';

/** Something that changes by itself, as the files of a city that arrive. */
function changing(): { page: ReactElement; change: (to: string) => void } {
  let value = 'here';
  const listeners = new Set<() => void>();
  const followed = {
    follow: (listener: () => void) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    read: () => value,
  };

  function Page(): ReactElement {
    return <p>{useFollowed(followed, 'on its way')}</p>;
  }

  return {
    page: <Page />,
    change: to => {
      value = to;
      listeners.forEach(listener => {
        listener();
      });
    },
  };
}

describe('useFollowed', () => {
  afterEach(clear);

  it('Given a page being written for the site, When it is asked, Then it is what there is at first', () => {
    expect(written(changing().page)).toBe('<p>on its way</p>');
  });

  it('Given a page that is open, When something changes, Then it is drawn again', () => {
    const { change, page } = changing();
    const drawn = draw(page);
    expect(drawn.textContent).toBe('here');

    act(() => {
      change('here again');
    });

    expect(drawn.textContent).toBe('here again');
  });
});
