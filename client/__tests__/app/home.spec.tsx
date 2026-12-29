import { userEvent, within } from '@testing-library/react-native';
import { screen, waitFor } from 'expo-router/testing-library';
import { generateMetadata } from '@/app';
import { PRODUCT_NAME } from '@/constants/product';
import { openApp } from '../fixtures/app.fixture';
import { CITY, EVERYTHING, ONLY_PLACES } from '../fixtures/city.fixture';
import { reportsSent, serve, serveNever, serveNoList, serveNothing } from '../fixtures/site.fixture';

const user = userEvent.setup();

const button = (name: string | RegExp): ReturnType<typeof screen.getByRole> => screen.getByRole('button', { name });
const find = (name: string | RegExp): ReturnType<typeof screen.findByRole> => screen.findByRole('button', { name });

/** Touches one thing after the other. */
async function press(...names: readonly (string | RegExp)[]): Promise<void> {
  for (const name of names) {
    await user.press(await find(name));
  }
}

let address: () => URL;

async function open(at = '/'): Promise<void> {
  address = await openApp(at);
}

/** What the page asks for, as the address of the proposals says it. */
async function asked(): Promise<URLSearchParams> {
  await user.press(screen.getByRole('link', { name: 'Find the hidden gems' }));

  return address().searchParams;
}

beforeEach(() => {
  serve(EVERYTHING);
});

describe('the first page', () => {
  it('Given the app just opened, When the first page is drawn, Then it asks how much to spend', async () => {
    await open();

    expect(await screen.findByRole('heading', { name: 'How much do you want to spend?' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Total budget in euros')).toHaveDisplayValue('200');
    expect(screen.getByText('€100 each, all included')).toBeOnTheScreen();
  });

  it('Given the city that arrives, When nobody picks anything, Then it is there, next Saturday', async () => {
    await open();

    expect(await find('When: Saturday, January 16')).toBeEnabled();
    expect(screen.getByText('Sampletown')).toBeOnTheScreen();
  });

  it('Given the first page, When + is tapped, Then the budget goes up', async () => {
    await open();

    await press('Spend more');

    expect(screen.getByLabelText('Total budget in euros')).toHaveDisplayValue('210');
    expect(screen.getByText('€105 each, all included')).toBeOnTheScreen();
  });

  it('Given two people, When one more comes, or one leaves, Then the money of each is worked out again', async () => {
    await open();

    await press('One more person');
    expect(screen.getByText('€66 each, all included')).toBeOnTheScreen();

    await press('One person less', 'One person less');
    expect(screen.getByText('For one person, all included')).toBeOnTheScreen();
    expect(button('One person less')).toBeDisabled();
  });

  it('Given nobody who picks anything, When they look for the gems, Then the question is all in the address', async () => {
    await open();
    await find('When: Saturday, January 16');

    expect(Object.fromEntries(await asked())).toEqual({
      city: 'sampletown',
      date: '2027-01-16',
      for: 'evening',
      budget: '200',
      people: '2',
      want: 'eat,sleep,fun',
      beds: 'home,hotel,guesthouse',
    });
    expect(address().pathname).toBe('/plans');
  });

  it('Given an address with a question, When the page opens, Then the form says it', async () => {
    await open('/?for=trip&nights=4&budget=900&people=3&date=2027-02-05&arrive=evening');

    expect(await find('When: Friday, February 5')).toBeOnTheScreen();
    expect(screen.getByLabelText('Total budget in euros')).toHaveDisplayValue('900');
    expect(button('More days')).toBeSelected();
    expect(button('You arrive: Evening')).toBeOnTheScreen();
  });

  it('Given an address of last week, When the page opens, Then it asks about next Saturday', async () => {
    await open('/?date=2027-01-06');

    expect(await find('When: Saturday, January 16')).toBeOnTheScreen();
  });

  it('Given the site being built, When the first page is written, Then it has a title and a description', () => {
    const { title, description } = generateMetadata();

    expect(title).toBe(PRODUCT_NAME);
    expect(description).toContain('how much you want to spend');
  });
});

describe('when and where', () => {
  it('Given the calendar, When a day is picked, Then it closes, and the day is the new one', async () => {
    await open();
    await press('When: Saturday, January 16');
    expect(button('Saturday, January 16')).toBeSelected();
    expect(button('Tuesday, January 12')).toBeDisabled();
    expect(button('Previous month')).toBeDisabled();

    await press('Sunday, January 17');

    expect(button('When: Sunday, January 17')).toBeCollapsed();
    expect(screen.queryByRole('button', { name: 'Next month' })).toBeNull();
    expect((await asked()).get('date')).toBe('2027-01-17');
  });

  it('Given the calendar, When somebody goes to another month and back, Then the months are the right ones', async () => {
    await open();
    await press('When: Saturday, January 16', 'Next month');
    expect(screen.getByText('February 2027')).toBeOnTheScreen();

    await press('Previous month');

    expect(screen.getByText('January 2027')).toBeOnTheScreen();
  });

  it('Given a year ahead, When somebody gets to its end, Then there are no more months', async () => {
    await open('/?date=2028-01-10');

    await press('When: Monday, January 10');

    expect(button('Next month')).toBeDisabled();
    expect(button('Thursday, January 13')).toBeEnabled();
    expect(button('Friday, January 14')).toBeDisabled();
  });

  it('Given two cities, When the other is picked, Then the question is about it', async () => {
    serve(EVERYTHING, { ...EVERYTHING, city: { ...CITY, id: 'elsewhere', name: 'Elsewhere' } });
    await open();

    await press('Where: Sampletown', 'Elsewhere');

    expect(await find('Where: Elsewhere')).toBeOnTheScreen();
    expect((await asked()).get('city')).toBe('elsewhere');
  });

  it('Given more days, When they are asked for, Then the form asks for the nights too', async () => {
    await open();

    await press('More days', 'One more night', 'You arrive: Afternoon', 'Evening', 'You leave: Afternoon', 'Morning');

    const question = await asked();
    expect(['for', 'nights', 'arrive', 'leave'].map(name => question.get(name))).toEqual([
      'trip',
      '3',
      'evening',
      'morning',
    ]);
  });
});

describe('a city that is not ready', () => {
  const look = async (name: string): Promise<void> => {
    await press('Where: Sampletown');
    await user.type(screen.getByLabelText('Look for another city'), name);
  };

  it('Given a city that nobody has prepared, When somebody asks for it, Then it is sent, and the question stays the same', async () => {
    const site = serve(EVERYTHING);
    await open();

    await look('lisb');
    await press(/^Lisbon/);
    expect(screen.getByRole('heading', { name: 'Lisbon' })).toBeOnTheScreen();
    expect(
      screen.getByText('It is not ready yet: the more people ask for it, the sooner I prepare it.'),
    ).toBeOnTheScreen();
    await press('Ask for it');

    expect(screen.getByText('Thank you, noted: when it is ready you find it here.')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Ask for it' })).toBeNull();
    await waitFor(() => {
      expect(reportsSent(site)).toEqual([{ kind: 'city', id: '00000000-0000-0000-0000-000000000001', city: 'n2' }]);
    });
    expect((await asked()).get('city')).toBe('sampletown');
  });

  it('Given a city that is ready, When somebody finds it, Then the question is about it', async () => {
    serve({ ...EVERYTHING, city: { ...CITY, id: 'elsewhere', name: 'Elsewhere', onMap: 'n9' } }, EVERYTHING);
    await open();
    await press('Where: Elsewhere');
    await user.type(screen.getByLabelText('Look for another city'), 'sample');

    await press(/^Sampletown Italy/);

    expect(await find('Where: Sampletown')).toBeCollapsed();
    expect((await asked()).get('city')).toBe('sampletown');
  });

  it('Given somebody who changes their mind, When they go back, Then what they typed is still there', async () => {
    await open();
    await look('lisb');
    await press(/^Lisbon/, 'Another city');

    expect(screen.getByDisplayValue('lisb')).toBeOnTheScreen();
    expect(button(/^Lisbon/)).toBeOnTheScreen();
    expect(screen.getByText('1 result')).toBeOnTheScreen();
  });

  it.each([
    ['sa', 'Type at least three letters.'],
    ['nowhere', 'I cannot find it: the list has cities and towns, not the smallest villages.'],
  ])('Given "%s", When nothing has this name, Then the page says: %s', async (typed, expected) => {
    await open();

    await look(typed);

    expect(await screen.findByText(expected)).toBeOnTheScreen();
  });

  it('Given a list that does not arrive, When somebody tries again, Then it is there', async () => {
    await open();
    await find('Where: Sampletown');
    serveNothing();
    await look('lis');
    expect(await screen.findByText('The data did not arrive')).toBeOnTheScreen();
    serve(EVERYTHING);

    await press('Try again');

    expect(await find(/^Lisbon/)).toBeOnTheScreen();
  });

  it('Given a slow connection, When somebody types, Then the page says that it is looking', async () => {
    await open();
    await find('Where: Sampletown');
    serveNever();

    await look('lis');

    expect(screen.getByText('Looking in the list…')).toBeOnTheScreen();
  });

  it('Given a site with one city and no list of the others, When the form is drawn, Then there is nothing to open', async () => {
    serveNoList(EVERYTHING);
    await open();

    expect(await screen.findByText('Sampletown')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^Where/ })).toBeNull();
  });

  it('Given two cities and no list of the others, When the field is open, Then there is nothing to look in', async () => {
    serveNoList(EVERYTHING, { ...EVERYTHING, city: { ...CITY, id: 'elsewhere', name: 'Elsewhere' } });
    await open();

    await press('Where: Sampletown');

    expect(await find('Elsewhere')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Look for another city')).toBeNull();
  });
});

describe('what to do', () => {
  it('Given three things to do, When one is turned off, Then the form stops asking about it', async () => {
    await open();
    expect(screen.getByRole('heading', { name: 'What dinner' })).toBeOnTheScreen();

    await press('Eat');

    expect(button('Eat')).not.toBeSelected();
    expect(screen.queryByRole('heading', { name: 'What dinner' })).toBeNull();
    expect((await asked()).get('want')).toBe('sleep,fun');
  });

  it('Given a city without beds nor events, When the form is drawn, Then it says so, and does not ask for them', async () => {
    serve(ONLY_PLACES);
    await open();

    expect(await screen.findByText('I know no beds in Sampletown: the budget is for the rest.')).toBeOnTheScreen();
    expect(button('Sleep')).toBeDisabled();
    expect(button('Sleep')).not.toBeSelected();
    expect(screen.queryByRole('heading', { name: 'Where to sleep' })).toBeNull();
    expect(screen.getByText('Whatever I find')).toBeOnTheScreen();
    await press(/^What you like/);
    expect(screen.queryByRole('heading', { name: 'Events' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'For a drink' })).toBeOnTheScreen();
  });

  it('Given a bed that is wanted, When the city has none, Then in the next one it is looked for again', async () => {
    serve(ONLY_PLACES, { ...EVERYTHING, city: { ...CITY, id: 'elsewhere', name: 'Elsewhere' } });
    await open();
    await screen.findByText(/^I know no beds in Sampletown/);
    await press('Go out', 'Eat');
    // The last one that is on stays, because there is no bed to look for.
    expect(button('Eat')).toBeSelected();

    await press('Where: Sampletown', 'Elsewhere');

    expect(await find('Sleep')).toBeSelected();
    expect(screen.queryByText(/^I know no beds/)).toBeNull();
    expect((await asked()).get('want')).toBe('eat,sleep');
  });

  it('Given only a bed, When the form is drawn, Then nobody is asked for their tastes', async () => {
    await open('/?want=sleep');

    expect(await find('Sleep')).toBeSelected();
    expect(screen.queryByText('What you like')).toBeNull();
  });

  it('Given a night there, When the form is drawn, Then a room in the home of somebody else has to be asked for', async () => {
    await open();

    expect(await find('Whole place')).toBeSelected();
    expect(button('Hotel')).toBeSelected();
    expect(button('B&B')).toBeSelected();
    expect(button('Room in someone’s home')).not.toBeSelected();

    await press('Room in someone’s home', 'Whole place');

    expect((await asked()).get('beds')).toBe('hotel,guesthouse,room');
  });

  it('Given one kind of bed, When it is turned off, Then it stays: they have to sleep somewhere', async () => {
    await open('/?beds=hotel');

    await press('Hotel');

    expect(button('Hotel')).toBeSelected();
  });

  it.each(['/?want=eat,fun', '/?for=day'])(
    'Given %s, When the form is drawn, Then nobody is asked for beds',
    async at => {
      await open(at);

      expect(await find('When: Saturday, January 16')).toBeOnTheScreen();
      expect(screen.queryByRole('heading', { name: 'Where to sleep' })).toBeNull();
    },
  );

  it('Given a dinner, When its kind and its time are picked, Then the question has them', async () => {
    await open();
    await find('When: Saturday, January 16');

    await press('Pizza', 'Street food', 'Pizza', 'Dinner at: Any time', '20:30');

    const question = await asked();
    expect([question.get('dinner'), question.get('at')]).toEqual(['street-food', '20:30']);
  });

  it('Given a time that the form does not offer, When it comes with the address, Then it is there', async () => {
    await open('/?at=20:45');
    await find('When: Saturday, January 16');

    await press('Dinner at: 20:45');
    expect(within(screen.getByLabelText('Dinner at')).getByRole('button', { name: '20:45' })).toBeSelected();
    await press('Any time');

    expect((await asked()).has('at')).toBe(false);
  });

  it('Given a day, When some of its parts are picked, Then the question is about those', async () => {
    await open();

    await press('A day', 'Breakfast', 'Dinner', 'Evening');

    const question = await asked();
    expect([question.get('for'), question.get('parts')]).toEqual(['day', 'morning,lunch,afternoon']);
  });

  it('Given the tastes, When some are picked, Then they are said in one line, and in the question', async () => {
    await open();
    expect(screen.getByText('Everything: concerts, comedy, cocktails…')).toBeOnTheScreen();

    await press(/^What you like/, 'Jazz and blues', 'Beer and pubs', /^What you like/);

    expect(screen.getByText('Jazz and blues, Beer and pubs')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Cinema' })).toBeNull();
    const question = await asked();
    expect([question.get('events'), question.get('bars')]).toEqual(['jazz', 'beer']);
  });
});

describe('a phone without a connection', () => {
  it('Given data that do not arrive, When somebody tries again, Then the form fills up', async () => {
    serveNothing();
    await open();
    expect(await screen.findByText('The data did not arrive')).toBeOnTheScreen();
    expect(button('When: Next Saturday')).toBeDisabled();
    serve(EVERYTHING);

    await press('Try again');

    expect(await find('When: Saturday, January 16')).toBeEnabled();
    expect(screen.queryByText('The data did not arrive')).toBeNull();
  });
});
