import { render, screen } from '@testing-library/react-native';
import { SearchingIn } from '@/components/searching-in';
import { EVERYTHING, ONLY_PLACES } from '../fixtures/city.fixture';

const { events, exhibitions, stays } = EVERYTHING;

describe('SearchingIn', () => {
  it.each([
    ['everything', EVERYTHING, 'Comparing 12 places, 4 beds and 4 events in Sampletown'],
    ['no beds', { ...ONLY_PLACES, events, exhibitions }, 'Comparing 12 places and 4 events in Sampletown'],
    ['no events', { ...ONLY_PLACES, stays }, 'Comparing 12 places and 4 beds in Sampletown'],
    ['neither', ONLY_PLACES, 'Comparing 12 places in Sampletown'],
  ])('Given a city with %s, When it is searched, Then the page says what is compared', async (_, files, expected) => {
    await render(<SearchingIn files={files} />);

    expect(screen.getByText(expected)).toBeOnTheScreen();
  });
});
