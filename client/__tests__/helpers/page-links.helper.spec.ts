import { FIRST_DRAFT } from '@/constants/question';
import { pageLink } from '@/helpers/page-links.helper';

describe('the address of a page about a question', () => {
  it('Given a proposal, When it is linked, Then the address says the question, and which one it is', () => {
    expect(pageLink('/plan', { ...FIRST_DRAFT, budget: 90 }, { n: '2' })).toMatchObject({
      pathname: '/plan',
      params: { budget: '90', people: '2', for: 'evening', n: '2' },
    });
  });
});
