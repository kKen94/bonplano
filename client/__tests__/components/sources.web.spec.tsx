import type { LinkProps } from 'expo-router';
import { Sources } from '@/components/sources';
import { ATTRIBUTIONS, EVERYTHING } from '../fixtures/city.fixture';
import { written } from '../fixtures/site-page.fixture';

jest.mock('expo-router', () => ({ Link: ({ children }: LinkProps) => children }));

describe('Sources, in a page being written for the site', () => {
  it('Given data of years ago, When nobody knows what day it is, Then the page does not say that they are old', () => {
    const page = written(<Sources attributions={ATTRIBUTIONS} files={EVERYTHING} />);

    expect(page).toContain('The mappers');
    expect(page).not.toContain('days old');
  });
});
