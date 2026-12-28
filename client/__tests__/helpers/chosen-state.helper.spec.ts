import { chosenState } from '@/helpers/chosen-state.helper';

describe('a choice on a phone', () => {
  it('Given a choice, When it is picked, Then who hears the app is told in the way of phones', () => {
    expect([chosenState(true), chosenState(false)]).toEqual([{ 'aria-selected': true }, { 'aria-selected': false }]);
  });
});
