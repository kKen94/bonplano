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

  it('Given a licence that the app has no page for, When it is written, Then it is its name alone', async () => {
    const attributions = { ...ATTRIBUTIONS, places: { ...ATTRIBUTIONS.places, licence: 'Their own' } };

    await render(<Sources attributions={attributions} files={EVERYTHING} />);

    expect(screen.getByText(/^Places: The mappers, January 13, 2027, Their own$/)).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: 'Licence Their own' })).toBeNull();
  });
});
