import { Socket } from 'node:net';

// The phone of the tests is in English; a test that needs another language says so.
jest.mock('expo-localization', () => {
  const locales = [{ languageTag: 'en-GB' }];

  return { getLocales: jest.fn(() => locales), useLocales: jest.fn(() => locales) };
});

// The texts have to be there before any page is drawn, and after the phone has its language.
jest.requireActual('@/i18n');

beforeEach(() => {
  // A test that checks nothing is a failure, not a success.
  expect.hasAssertions();
  // No test talks to anybody.
  jest.spyOn(Socket.prototype, 'connect').mockImplementation(() => {
    throw new Error('A test tried to open a connection.');
  });
});
