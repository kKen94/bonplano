import { createReports } from '@/helpers/reports.helper';
import { readStorage, writeStorage } from '@/helpers/storage.helper.web';
import { GEM, WANTED } from '../fixtures/reports.fixture';

/** Turns the browser into one that keeps nothing: somebody told it so. */
function keepNothing(): void {
  jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new DOMException('Not allowed.', 'SecurityError');
  });
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('No room.', 'QuotaExceededError');
  });
}

afterEach(() => {
  jest.restoreAllMocks();
  window.localStorage.clear();
});

describe('what a browser keeps', () => {
  it('Given something written, When it is read, Then it is there', () => {
    expect(readStorage('a-name')).toBeNull();

    expect(writeStorage('a-name', 'something')).toBe(true);

    expect(readStorage('a-name')).toBe('something');
  });

  it('Given a browser that keeps nothing, When something is written, Then nobody believes that it is there', () => {
    keepNothing();

    expect(writeStorage('a-name', 'something')).toBe(false);
    expect(readStorage('a-name')).toBeNull();
  });

  it('Given a browser that keeps nothing, When somebody reports two gems, Then they stay while the page is open', () => {
    keepNothing();
    jest.useFakeTimers();
    const reports = createReports();

    reports.add(GEM, 'Osteria del Sole', '2027-01-13');
    reports.add(WANTED, 'Lisbon', '2027-01-13');

    expect(reports.kept.read().map(({ name }) => name)).toEqual(['Osteria del Sole', 'Lisbon']);
  });
});
