import { Socket } from 'node:net';

// The phone of the tests is in English; a test that needs another language says so.
jest.mock('expo-localization', () => {
  const locales = [{ languageTag: 'en-GB' }];

  return { getLocales: jest.fn(() => locales), useLocales: jest.fn(() => locales) };
});

// What the phone of the tests keeps, and the numbers that it draws by lot: each is the one after the last.
const mockKept = new Map<string, string>();
let mockDrawn = 0;

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (name: string) => mockKept.get(name) ?? null,
    setItemSync: (name: string, text: string) => {
      mockKept.set(name, text);
    },
  },
}));
jest.mock('expo-crypto', () => ({
  getRandomBytes: (howMany: number) => {
    mockDrawn += 1;

    return new Uint8Array(howMany).fill(mockDrawn, -1);
  },
}));

// The texts have to be there before any page is drawn, and after the phone has its language.
jest.requireActual('@/i18n');

beforeEach(() => {
  // A test that checks nothing is a failure, not a success.
  expect.hasAssertions();
  // Whoever opens the app has never reported anything.
  mockKept.clear();
  mockDrawn = 0;
  // No test talks to anybody.
  jest.spyOn(Socket.prototype, 'connect').mockImplementation(() => {
    throw new Error('A test tried to open a connection.');
  });
});
