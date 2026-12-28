import { act } from 'react';
import type { ReactElement } from 'react';
import { MINUTE } from '@/constants/clock';
import { useMinute } from '@/hooks/use-minute';
import { clear, draw } from '../fixtures/dom.fixture';
import { written } from '../fixtures/site-page.fixture';

const TEN = Date.parse('2027-01-13T09:00:00Z');

function Clock(): ReactElement {
  return <time>{String(useMinute())}</time>;
}

describe('useMinute', () => {
  afterEach(clear);

  it('Given a page being written for the site, When it asks what time it is, Then nobody knows', () => {
    expect(written(<Clock />)).toBe('<time>null</time>');
  });

  it('Given a page that stays open, When a minute goes by, Then it says the new one', () => {
    jest.useFakeTimers({ now: TEN + 30_000 });
    const page = draw(<Clock />);
    expect(page.textContent).toBe(String(TEN));

    act(() => {
      jest.advanceTimersByTime(MINUTE);
    });

    expect(page.textContent).toBe(String(TEN + MINUTE));
  });
});
