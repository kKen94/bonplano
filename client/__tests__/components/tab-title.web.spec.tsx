import { renderToString } from 'react-dom/server';
import { TabTitle } from '@/components/tab-title';

describe('TabTitle', () => {
  it('Given a page of the site, When it is written, Then its tab has the title', () => {
    expect(renderToString(<TabTitle>There is no page here</TabTitle>)).toBe('<title>There is no page here</title>');
  });
});
