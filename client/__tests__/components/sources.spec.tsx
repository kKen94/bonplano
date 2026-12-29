import { render, screen } from '@testing-library/react-native';
import { Sources } from '@/components/sources';
import { setTheClock } from '../fixtures/app.fixture';
import { ATTRIBUTIONS, EVERYTHING } from '../fixtures/city.fixture';
import { wordsOf } from '../fixtures/words.fixture';

describe('Sources', () => {
  it.each([
    ['2027-01-15T22:59:00Z', []],
    ['2027-01-15T23:00:00Z', ['These data are 3 days old: check hours and events.']],
  ])('Given data of the 13th, When it is %s, Then what the page says of their age is: %j', async (moment, expected) => {
    setTheClock(Date.parse(moment));

    await render(<Sources attributions={ATTRIBUTIONS} files={EVERYTHING} />);

    expect(wordsOf(screen.queryAllByText(/^These data/))).toEqual(expected);
  });

  it('Given a city whose beds and events nobody publishes, When its sources are written, Then the page says so', async () => {
    setTheClock(Date.parse('2027-01-16T12:00:00Z'));

    await render(<Sources attributions={{ ...ATTRIBUTIONS, stays: null, events: null }} files={EVERYTHING} />);

    expect(screen.getByText(/^Places: The mappers, /)).toBeOnTheScreen();
    expect(wordsOf(screen.queryAllByText(/nobody publishes/))).toEqual([
      'Beds: nobody publishes them openly here, so I know none.',
      'Events: nobody publishes them openly here, so I know none.',
    ]);
    // There are no events to tell the age of the data: the places do.
    expect(screen.getByText('These data are 3 days old: check hours and events.')).toBeOnTheScreen();
  });

  it('Given a licence that the app has no page for, When it is written, Then it is its name alone', async () => {
    const attributions = { ...ATTRIBUTIONS, places: { ...ATTRIBUTIONS.places, licence: 'Their own' } };

    await render(<Sources attributions={attributions} files={EVERYTHING} />);

    expect(screen.getByText(/^Places: The mappers, January 13, 2027, Their own$/)).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: 'Licence Their own' })).toBeNull();
  });
});
