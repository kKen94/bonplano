import { spokenIn } from '@/helpers/spoken-in.helper';

describe('words in another language, in a browser', () => {
  it('Given their language, When they are read out loud, Then the page says which one it is', () => {
    expect(spokenIn('it')).toEqual({ lang: 'it' });
  });
});
