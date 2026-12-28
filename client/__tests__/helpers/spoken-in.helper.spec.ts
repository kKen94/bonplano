import { spokenIn } from '@/helpers/spoken-in.helper';

describe('words in another language, on a phone', () => {
  it('Given their language, When a phone reads them out loud, Then it knows which one it is', () => {
    expect(spokenIn('it')).toEqual({ accessibilityLanguage: 'it' });
  });
});
