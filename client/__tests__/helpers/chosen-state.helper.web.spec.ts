import { chosenState } from '@/helpers/chosen-state.helper';

describe('a choice in a browser', () => {
  it('Given a choice, When it is picked, Then its button stays down', () => {
    expect([chosenState(true), chosenState(false)]).toEqual([{ 'aria-pressed': true }, { 'aria-pressed': false }]);
  });
});
