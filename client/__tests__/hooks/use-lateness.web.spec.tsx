import type { ReactElement } from 'react';
import { useLateness } from '@/hooks/use-lateness';
import type { Question } from '@/models/question.model';
import { EVERYTHING, NOW, WEDNESDAY } from '../fixtures/city.fixture';
import { clear, draw } from '../fixtures/dom.fixture';
import { cityData, question } from '../fixtures/question.fixture';
import { written } from '../fixtures/site-page.fixture';

const data = cityData(EVERYTHING);

function Page({ asked }: { readonly asked: Question }): ReactElement {
  return <p>{JSON.stringify(useLateness({ data, question: asked }))}</p>;
}

describe('useLateness', () => {
  afterEach(clear);

  it('Given a page being written for the site, When it is asked how late it is, Then it is not late', () => {
    expect(written(<Page asked={question({ date: '2020-01-01' })} />)).toContain('&quot;over&quot;:false');
  });

  it.each([
    ['today, from half past ten', { date: WEDNESDAY, since: 630 }, { over: false, askAgainFrom: null }],
    ['today, from ten', { date: WEDNESDAY, since: 600 }, { over: false, askAgainFrom: null }],
    ['today, from half past nine', { date: WEDNESDAY, since: 570 }, { over: false, askAgainFrom: 615 }],
    ['yesterday', { date: '2027-01-12' }, { over: true, askAgainFrom: null }],
    ['another day', {}, { over: false, askAgainFrom: null }],
  ])('Given ten in the morning, When the question is about %s, Then the page knows it', (_, changes, lateness) => {
    jest.useFakeTimers({ now: NOW });

    expect(JSON.parse(draw(<Page asked={question(changes)} />).textContent)).toEqual(lateness);
  });
});
